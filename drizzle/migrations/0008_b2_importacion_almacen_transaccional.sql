CREATE TABLE public.importaciones_almacen (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bodega_id uuid NOT NULL REFERENCES public.bodegas(id),
 user_id uuid NOT NULL, modo text NOT NULL CHECK (modo IN ('inicial','catalogo','regularizacion')),
 huella text NOT NULL, archivo text, motivo text NOT NULL, detalle jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (bodega_id, modo, huella)
);
GRANT SELECT, INSERT ON public.importaciones_almacen TO authenticated;
GRANT ALL ON public.importaciones_almacen TO service_role;
ALTER TABLE public.importaciones_almacen ENABLE ROW LEVEL SECURITY;
CREATE POLICY importaciones_almacen_read ON public.importaciones_almacen FOR SELECT TO authenticated USING (bodega_id IN (SELECT public.current_user_bodegas()));
CREATE POLICY importaciones_almacen_insert ON public.importaciones_almacen FOR INSERT TO authenticated WITH CHECK (public.is_bodega_admin(bodega_id) AND user_id=auth.uid());
CREATE TRIGGER importaciones_almacen_audit AFTER INSERT ON public.importaciones_almacen FOR EACH ROW EXECUTE FUNCTION public.audit_producto_generic();

CREATE FUNCTION public.importar_almacen(_bodega uuid, _filas jsonb, _modo text, _confirmar boolean DEFAULT false, _huella text DEFAULT NULL, _motivo text DEFAULT '', _archivo text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE
 r jsonb; p public.productos%ROWTYPE; l public.producto_lotes%ROWTYPE;
 np jsonb; nl jsonb; anterior jsonb; detalles jsonb := '[]'; d jsonb;
 err text; pa text; la text; clave text; vistos text[] := '{}'; catalogos jsonb := '{}'; cat jsonb;
 pid uuid; lid uuid; n integer; errores integer := 0; input_hash text; preview_hash text; resultado jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_bodega_admin(_bodega) OR NOT EXISTS(SELECT 1 FROM public.bodegas WHERE id=_bodega) THEN
  RAISE EXCEPTION 'Importación reservada al administrador de este centro' USING ERRCODE='42501';
 END IF;
 IF _modo IS NULL OR _filas IS NULL OR _modo NOT IN ('inicial','catalogo','regularizacion') OR jsonb_typeof(_filas)<>'array' OR jsonb_array_length(_filas) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Importación no válida (entre 1 y 2000 filas)'; END IF;
 IF _confirmar THEN
  IF length(trim(_motivo)) NOT BETWEEN 3 AND 500 OR _motivo IS NULL THEN RAISE EXCEPTION 'Indica el motivo de la importación o regularización'; END IF;
  LOCK TABLE public.productos, public.producto_lotes IN SHARE ROW EXCLUSIVE MODE;
 END IF;
 SELECT md5(jsonb_agg(value - 'fila' ORDER BY lower(trim(value->>'codigo')),lower(trim(value->>'lote')))::text) INTO input_hash FROM jsonb_array_elements(_filas);
 IF EXISTS(SELECT 1 FROM public.importaciones_almacen WHERE bodega_id=_bodega AND modo=_modo AND huella=input_hash) THEN
  RETURN jsonb_build_object('filas','[]'::jsonb,'huella',input_hash,'repetida',true,'aplicada',false);
 END IF;
 FOR r IN SELECT value FROM jsonb_array_elements(_filas) LOOP
  p := NULL; l := NULL; np := NULL; nl := NULL; err := NULL; pa := 'Sin cambios'; la := 'Sin lote'; anterior := NULL;
  BEGIN
   IF jsonb_typeof(r)<>'object' OR coalesce(trim(r->>'codigo'),'')='' OR length(r->>'codigo')>80 OR coalesce(trim(r->>'nombre'),'')='' OR length(r->>'nombre')>120 THEN RAISE EXCEPTION 'Código y nombre obligatorios'; END IF;
   IF NOT EXISTS(SELECT 1 FROM public.bodegas WHERE id=_bodega AND (lower(trim(nombre))=lower(trim(r->>'centro')) OR id::text=r->>'centro')) THEN RAISE EXCEPTION 'Centro diferente del seleccionado'; END IF;
   IF r->>'unidad' NOT IN ('kg','L') OR r->>'unidad' IS NULL THEN RAISE EXCEPTION 'Unidad: kg o L'; END IF;
   IF r->>'categoria' NOT IN ('levaduras','nutrientes','clarificantes','estabilizantes','enzimas','limpieza','laboratorio','aditivos','consumibles','otro') OR r->>'categoria' IS NULL THEN RAISE EXCEPTION 'Categoría no válida'; END IF;
   IF length(coalesce(r->>'fabricante',''))>120 OR length(coalesce(r->>'proveedor',''))>120 OR length(coalesce(r->>'lote',''))>80 OR length(coalesce(r->>'observaciones',''))>500 THEN RAISE EXCEPTION 'Texto demasiado largo'; END IF;
   IF coalesce((r->>'cantidad')::numeric,0)<0 OR coalesce((r->>'minimo')::numeric,0)<0 OR coalesce((r->>'critico')::numeric,0)<0 THEN RAISE EXCEPTION 'Cantidades negativas'; END IF;
   IF coalesce(r->>'cantidad','') IN ('NaN','Infinity','-Infinity') OR coalesce(r->>'minimo','') IN ('NaN','Infinity','-Infinity') OR coalesce(r->>'critico','') IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Cantidad no finita'; END IF;
   IF nullif(r->>'caducidad','') IS NOT NULL THEN
    IF (r->>'caducidad') !~ '^\d{4}-\d{2}-\d{2}$' THEN RAISE EXCEPTION 'Fecha de caducidad no válida'; END IF;
    PERFORM (r->>'caducidad')::date;
   END IF;
   IF coalesce(r->>'lote','')='' AND (r->>'cantidad' IS NOT NULL OR r->>'caducidad' IS NOT NULL) THEN RAISE EXCEPTION 'Cantidad o caducidad sin lote'; END IF;
   IF coalesce(r->>'lote','')<>'' AND r->>'cantidad' IS NULL THEN RAISE EXCEPTION 'Cantidad disponible obligatoria'; END IF;
   clave := lower(trim(r->>'codigo'));
   cat := jsonb_build_object('nombre',trim(r->>'nombre'),'categoria',r->>'categoria','fabricante',coalesce(r->>'fabricante',''),'proveedor',coalesce(r->>'proveedor',''),'unidad',r->>'unidad','minimo',r->'minimo','critico',r->'critico','observaciones',coalesce(r->>'observaciones',''));
   IF catalogos ? clave AND catalogos->clave <> cat THEN RAISE EXCEPTION 'Datos de catálogo contradictorios para el mismo código'; END IF;
   catalogos := jsonb_set(catalogos,ARRAY[clave],cat);
   clave := clave || '|' || lower(trim(coalesce(r->>'lote','')));
   IF clave=ANY(vistos) THEN RAISE EXCEPTION 'Producto/lote repetido en el archivo'; END IF;
   vistos := array_append(vistos,clave);
   SELECT count(*) INTO n FROM public.productos WHERE bodega_id=_bodega AND lower(trim(referencia))=lower(trim(r->>'codigo'));
   IF n>1 THEN RAISE EXCEPTION 'Código ambiguo en el catálogo'; END IF;
   SELECT * INTO p FROM public.productos WHERE bodega_id=_bodega AND lower(trim(referencia))=lower(trim(r->>'codigo'));
   IF p.id IS NULL THEN
    SELECT count(*) INTO n FROM public.productos WHERE bodega_id=_bodega AND lower(trim(nombre))=lower(trim(r->>'nombre'));
    IF n>1 THEN RAISE EXCEPTION 'Nombre ambiguo: revisar código del catálogo'; END IF;
    SELECT * INTO p FROM public.productos WHERE bodega_id=_bodega AND lower(trim(nombre))=lower(trim(r->>'nombre'));
    IF p.id IS NOT NULL AND nullif(trim(p.referencia),'') IS NOT NULL THEN RAISE EXCEPTION 'Producto ya existente con otro código'; END IF;
   END IF;
   IF p.id IS NOT NULL AND (p.tipo<>'enologico' OR NOT p.activo) THEN RAISE EXCEPTION 'Producto no enológico o inactivo: revisar catálogo'; END IF;
   IF p.id IS NULL AND _modo<>'inicial' THEN RAISE EXCEPTION 'Producto inexistente: usa Alta inicial'; END IF;
   np := jsonb_build_object('nombre',trim(r->>'nombre'),'referencia',coalesce(nullif(p.referencia,''),trim(r->>'codigo')),'categoria',r->>'categoria','fabricante',coalesce(nullif(r->>'fabricante',''),p.fabricante),'proveedor',coalesce(nullif(r->>'proveedor',''),p.proveedor),'unidad',r->>'unidad','stock_minimo',coalesce((r->>'minimo')::numeric,p.stock_minimo),'stock_critico',coalesce((r->>'critico')::numeric,p.stock_critico),'observaciones',coalesce(nullif(r->>'observaciones',''),p.observaciones));
   IF coalesce((np->>'stock_critico')::numeric,0)>coalesce((np->>'stock_minimo')::numeric,(np->>'stock_critico')::numeric,0) THEN RAISE EXCEPTION 'Stock crítico superior al mínimo'; END IF;
   IF p.id IS NULL THEN pa := 'Alta producto';
   ELSIF np IS DISTINCT FROM (to_jsonb(p) - ARRAY['id','bodega_id','tipo','lote','fecha_caducidad','activo','created_by','created_at','updated_at','ficha_tecnica_url','ficha_seguridad_url']) THEN
    IF _modo='catalogo' THEN pa := 'Actualizar catálogo'; ELSE RAISE EXCEPTION 'Catálogo diferente: usa Actualizar catálogo antes de importar cantidades'; END IF;
   END IF;
   IF p.id IS NOT NULL AND p.unidad IS DISTINCT FROM r->>'unidad' AND EXISTS(SELECT 1 FROM public.producto_lotes WHERE producto_id=p.id) THEN RAISE EXCEPTION 'No se cambia la unidad de productos con lotes históricos'; END IF;
   IF coalesce(r->>'lote','')<>'' THEN
    SELECT count(*) INTO n FROM public.producto_lotes WHERE bodega_id=_bodega AND producto_id=p.id AND lower(trim(numero_lote))=lower(trim(r->>'lote'));
    IF n>1 THEN RAISE EXCEPTION 'Lote ambiguo en el almacén'; END IF;
    SELECT * INTO l FROM public.producto_lotes WHERE bodega_id=_bodega AND producto_id=p.id AND lower(trim(numero_lote))=lower(trim(r->>'lote'));
    IF l.id IS NULL AND _modo<>'inicial' THEN RAISE EXCEPTION 'Lote inexistente: usa Alta inicial'; END IF;
    IF l.id IS NOT NULL AND l.unidad<>r->>'unidad' THEN RAISE EXCEPTION 'Unidad distinta del lote: no se convierten cantidades históricas'; END IF;
    nl := jsonb_build_object('numero_lote',coalesce(l.numero_lote,trim(r->>'lote')),'proveedor',coalesce(nullif(r->>'proveedor',''),l.proveedor),'fecha_caducidad',coalesce(nullif(r->>'caducidad','')::date,l.fecha_caducidad),'cantidad_disponible',(r->>'cantidad')::numeric,'unidad',r->>'unidad','observaciones',coalesce(nullif(r->>'observaciones',''),l.observaciones));
    IF l.id IS NULL THEN la := 'Alta lote';
    ELSE
     IF (nl - 'cantidad_disponible') IS DISTINCT FROM jsonb_build_object('numero_lote',l.numero_lote,'proveedor',l.proveedor,'fecha_caducidad',l.fecha_caducidad,'unidad',l.unidad,'observaciones',l.observaciones) THEN
      IF _modo='catalogo' THEN la := 'Actualizar lote'; ELSE RAISE EXCEPTION 'Datos del lote diferentes: usa Actualizar catálogo'; END IF;
     ELSE la := 'Sin cambios'; END IF;
     IF l.cantidad_disponible<>(r->>'cantidad')::numeric THEN
      IF _modo<>'regularizacion' THEN RAISE EXCEPTION 'Cantidad distinta: requiere Regularización autorizada'; END IF;
      IF NOT public.can_rectify_movimientos(_bodega) THEN RAISE EXCEPTION 'Sin permiso para regularizar'; END IF;
      IF l.estado='bloqueado' THEN RAISE EXCEPTION 'Lote bloqueado: no se regulariza desde importación'; END IF;
      la := 'Regularizar stock';
     END IF;
    END IF;
   ELSIF _modo='regularizacion' THEN RAISE EXCEPTION 'La regularización requiere lote'; END IF;
   anterior := jsonb_build_object('producto',CASE WHEN p.id IS NULL THEN NULL ELSE to_jsonb(p) END,'lote',CASE WHEN l.id IS NULL THEN NULL ELSE to_jsonb(l) END);
  EXCEPTION WHEN OTHERS THEN err := SQLERRM; errores := errores+1;
  END;
  detalles := detalles || jsonb_build_array(jsonb_build_object('fila',(r->>'fila')::integer,'codigo',r->>'codigo','nombre',r->>'nombre','lote',r->>'lote','producto',pa,'accion',la,'anterior',anterior,'previsto',jsonb_build_object('producto',np,'lote',nl),'error',err));
 END LOOP;
 preview_hash := md5(detalles::text);
 resultado := jsonb_build_object('filas',detalles,'huella',preview_hash,'repetida',false,'aplicada',false);
 IF NOT _confirmar THEN RETURN resultado; END IF;
 IF errores>0 THEN RAISE EXCEPTION 'Importación bloqueada: corrige todas las filas con error'; END IF;
 IF _huella IS DISTINCT FROM preview_hash THEN RAISE EXCEPTION 'El almacén ha cambiado. Actualiza la vista previa antes de confirmar'; END IF;
 FOR d IN SELECT value FROM jsonb_array_elements(detalles) LOOP
  np := d->'previsto'->'producto'; nl := d->'previsto'->'lote'; pid := (d->'anterior'->'producto'->>'id')::uuid; lid := (d->'anterior'->'lote'->>'id')::uuid;
  IF pid IS NULL THEN
   SELECT id INTO pid FROM public.productos WHERE bodega_id=_bodega AND lower(trim(referencia))=lower(trim(d->>'codigo'));
   IF pid IS NULL THEN
    INSERT INTO public.productos(bodega_id,nombre,tipo,referencia,categoria,fabricante,proveedor,unidad,stock_minimo,stock_critico,observaciones,created_by)
    VALUES(_bodega,np->>'nombre','enologico',np->>'referencia',(np->>'categoria')::public.producto_categoria,np->>'fabricante',np->>'proveedor',np->>'unidad',(np->>'stock_minimo')::numeric,(np->>'stock_critico')::numeric,np->>'observaciones',auth.uid()) RETURNING id INTO pid;
   END IF;
  ELSIF d->>'producto'='Actualizar catálogo' THEN
   UPDATE public.productos SET nombre=np->>'nombre', referencia=np->>'referencia', categoria=(np->>'categoria')::public.producto_categoria,fabricante=np->>'fabricante',proveedor=np->>'proveedor',unidad=np->>'unidad',stock_minimo=(np->>'stock_minimo')::numeric,stock_critico=(np->>'stock_critico')::numeric,observaciones=np->>'observaciones' WHERE id=pid AND bodega_id=_bodega;
  END IF;
  IF d->>'accion'='Alta lote' THEN
   INSERT INTO public.producto_lotes(bodega_id,producto_id,numero_lote,proveedor,fecha_caducidad,cantidad_inicial,cantidad_disponible,unidad,observaciones,created_by)
   VALUES(_bodega,pid,nl->>'numero_lote',nl->>'proveedor',(nl->>'fecha_caducidad')::date,(nl->>'cantidad_disponible')::numeric,(nl->>'cantidad_disponible')::numeric,nl->>'unidad',nl->>'observaciones',auth.uid()) RETURNING id INTO lid;
  ELSIF d->>'accion'='Actualizar lote' THEN
   UPDATE public.producto_lotes SET proveedor=nl->>'proveedor',fecha_caducidad=(nl->>'fecha_caducidad')::date,observaciones=nl->>'observaciones',updated_by=auth.uid() WHERE id=lid AND bodega_id=_bodega;
  ELSIF d->>'accion'='Regularizar stock' THEN
   UPDATE public.producto_lotes SET cantidad_disponible=(nl->>'cantidad_disponible')::numeric,updated_by=auth.uid(),estado=CASE WHEN (nl->>'cantidad_disponible')::numeric<=0 THEN 'agotado'::public.lote_estado WHEN (nl->>'fecha_caducidad')::date<CURRENT_DATE THEN 'caducado'::public.lote_estado ELSE 'disponible'::public.lote_estado END WHERE id=lid AND bodega_id=_bodega;
  END IF;
 END LOOP;
 INSERT INTO public.importaciones_almacen(bodega_id,user_id,modo,huella,archivo,motivo,detalle) VALUES(_bodega,auth.uid(),_modo,input_hash,left(_archivo,255),trim(_motivo),detalles);
 RETURN jsonb_set(resultado,'{aplicada}','true');
END;
$$;
REVOKE ALL ON FUNCTION public.importar_almacen(uuid,jsonb,text,boolean,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.importar_almacen(uuid,jsonb,text,boolean,text,text,text) TO authenticated;
COMMENT ON FUNCTION public.importar_almacen(uuid,jsonb,text,boolean,text,text,text) IS 'B2: additive warehouse import; invoker RLS, dry preview, stale detection, atomic writes, content deduplication and audited explicit stock adjustment.';