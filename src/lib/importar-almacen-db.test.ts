import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { type FilaAlmacen, type VistaAlmacen } from "./importar-almacen";
import { construirTablaProductosOrden } from "./multioperacion";

const centro = "00000000-0000-4000-8000-000000000001";
const otroCentro = "00000000-0000-4000-8000-000000000002";
const admin = "00000000-0000-4000-8000-000000000010";
const operario = "00000000-0000-4000-8000-000000000011";
const f: FilaAlmacen = { fila: 2, centro: "Centro A", codigo: "BEN-01", nombre: "Bentonita", categoria: "clarificantes", fabricante: "", proveedor: "Enartis", unidad: "kg", lote: "LOT-01", caducidad: "2027-06-30", cantidad: 50, minimo: 10, critico: 5, observaciones: "" };
let db: PGlite;
const setup = `
CREATE ROLE authenticated; CREATE ROLE anon; CREATE ROLE service_role; CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.user',true),'')::uuid $$;
CREATE TYPE producto_categoria AS ENUM ('levaduras','nutrientes','clarificantes','estabilizantes','enzimas','limpieza','laboratorio','aditivos','consumibles','otro');
CREATE TYPE lote_estado AS ENUM ('disponible','agotado','caducado','bloqueado');
CREATE TABLE bodegas(id uuid PRIMARY KEY,nombre text);
CREATE TABLE memberships(user_id uuid,bodega_id uuid,admin boolean);
CREATE FUNCTION is_bodega_admin(uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$ SELECT EXISTS(SELECT 1 FROM memberships WHERE user_id=auth.uid() AND bodega_id=$1 AND admin) $$;
CREATE FUNCTION can_rectify_movimientos(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT is_bodega_admin($1) $$;
CREATE FUNCTION current_user_bodegas() RETURNS SETOF uuid LANGUAGE sql SECURITY DEFINER AS $$ SELECT bodega_id FROM memberships WHERE user_id=auth.uid() $$;
CREATE TABLE productos(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bodega_id uuid,nombre text,tipo text,lote text,proveedor text,fecha_caducidad date,activo boolean DEFAULT true,observaciones text,created_by uuid,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now(),categoria producto_categoria,fabricante text,referencia text,unidad text,stock_minimo numeric,stock_critico numeric,ficha_tecnica_url text,ficha_seguridad_url text);
CREATE TABLE producto_lotes(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),bodega_id uuid,producto_id uuid,numero_lote text,proveedor text,fecha_recepcion date,fecha_caducidad date,cantidad_inicial numeric,cantidad_disponible numeric,unidad text,coste_unitario numeric,ubicacion text,estado lote_estado DEFAULT 'disponible',motivo_bloqueo text,observaciones text,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now(),created_by uuid,updated_by uuid);
CREATE TABLE auditoria(id bigint GENERATED ALWAYS AS IDENTITY,bodega_id uuid,user_id uuid,accion text,tabla text,registro_id text,payload jsonb);
CREATE FUNCTION audit_producto_generic() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$ BEGIN INSERT INTO auditoria(bodega_id,user_id,accion,tabla,registro_id,payload) VALUES(NEW.bodega_id,auth.uid(),TG_OP,TG_TABLE_NAME,NEW.id::text,to_jsonb(NEW)); RETURN NEW; END $$;
CREATE TRIGGER audit_p AFTER INSERT OR UPDATE ON productos FOR EACH ROW EXECUTE FUNCTION audit_producto_generic();
CREATE TRIGGER audit_l AFTER INSERT OR UPDATE ON producto_lotes FOR EACH ROW EXECUTE FUNCTION audit_producto_generic();
GRANT USAGE ON SCHEMA public,auth TO authenticated,anon; GRANT SELECT ON bodegas TO authenticated;
GRANT SELECT,INSERT,UPDATE ON productos,producto_lotes TO authenticated;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY; ALTER TABLE producto_lotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY p_read ON productos FOR SELECT TO authenticated USING(bodega_id IN (SELECT current_user_bodegas()));
CREATE POLICY p_insert ON productos FOR INSERT TO authenticated WITH CHECK(is_bodega_admin(bodega_id) AND created_by=auth.uid());
CREATE POLICY p_update ON productos FOR UPDATE TO authenticated USING(is_bodega_admin(bodega_id));
CREATE POLICY l_all ON producto_lotes FOR ALL TO authenticated USING(bodega_id IN (SELECT current_user_bodegas()));
INSERT INTO bodegas VALUES('${centro}','Centro A'),('${otroCentro}','Centro B');
INSERT INTO memberships VALUES('${admin}','${centro}',true),('${operario}','${centro}',false);
`;
async function call(rows: FilaAlmacen[], mode = "inicial", confirm = false, hash = "", motive = "Prueba aislada", target = centro) {
  const result = await db.query<{ r: VistaAlmacen }>("SELECT importar_almacen($1,$2::jsonb,$3,$4,$5,$6,$7) r", [target, JSON.stringify(rows), mode, confirm, hash, motive, "prueba.xlsx"]);
  const r = result.rows[0]?.r;
  if (!r) throw new Error("Sin resultado");
  return r;
}
async function apply(rows = [f], mode = "inicial") { const p = await call(rows, mode); return call(rows, mode, true, p.huella); }
async function counts() {
  return (await db.query("SELECT (SELECT count(*) FROM productos)::int productos,(SELECT count(*) FROM producto_lotes)::int lotes,(SELECT count(*) FROM importaciones_almacen)::int importaciones")).rows[0];
}
beforeAll(async () => {
  db = new PGlite(); await db.exec(setup);
  await db.exec(readFileSync(new URL("../../drizzle/migrations/0008_b2_importacion_almacen_transaccional.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../../drizzle/migrations/0009_b2_importacion_almacen_identidades.sql", import.meta.url), "utf8"));
}, 30000);
beforeEach(async () => { await db.exec(`BEGIN; SET "test.user"='${admin}'; SET ROLE authenticated;`); });
afterEach(async () => { await db.exec("ROLLBACK"); });
afterAll(async () => { await db.close(); });

describe("Importación transaccional en base aislada", () => {
  it("previsualiza sin escribir productos, lotes ni historial", async () => {
    const p = await call([f]); expect(p.filas[0]?.error).toBeNull(); expect(p.filas[0]?.accion).toBe("Alta lote");
    expect(await counts()).toEqual({ productos: 0, lotes: 0, importaciones: 0 });
  });
  it("crea un producto y varios lotes sin duplicarlo", async () => {
    expect((await apply([f, { ...f, fila: 3, lote: "LOT-02", cantidad: 20 }])).aplicada).toBe(true);
    expect(await counts()).toEqual({ productos: 1, lotes: 2, importaciones: 1 });
  });
  it("evita repetir una importación incluso tras consumo y cambio de orden de filas", async () => {
    const rows = [f, { ...f, fila: 3, lote: "LOT-02", cantidad: 20 }]; await apply(rows);
    await db.exec("UPDATE producto_lotes SET cantidad_disponible=10");
    expect((await call([...rows].reverse())).repetida).toBe(true);
    expect((await call(rows, "inicial", true, "vieja")).aplicada).toBe(false);
    expect((await db.query<{ cantidad: number }>("SELECT cantidad_disponible::float cantidad FROM producto_lotes")).rows.map((r) => r.cantidad)).toEqual([10, 10]);
    expect(await counts()).toEqual({ productos: 1, lotes: 2, importaciones: 1 });
  });
  it("identifica código y lote existentes sin duplicarlos", async () => {
    await apply(); const p = await call([{ ...f, codigo: "ben-01", lote: "lot-01" }]);
    expect(p.filas[0]?.producto).toBe("Sin cambios"); expect(p.filas[0]?.accion).toBe("Sin cambios");
    expect(await counts()).toEqual({ productos: 1, lotes: 1, importaciones: 1 });
  });
  it("rechaza duplicados dentro del archivo y no aplica filas válidas parcialmente", async () => {
    const rows = [f, { ...f, fila: 3 }]; const p = await call(rows);
    expect(p.filas[1]?.error).toContain("repetido");
    await expect(call(rows, "inicial", true, p.huella)).rejects.toThrow("corrige todas");
    await db.exec("ROLLBACK; BEGIN; SET ROLE authenticated");
    expect(await counts()).toEqual({ productos: 0, lotes: 0, importaciones: 0 });
  });
  it("rechaza catálogos contradictorios de un mismo producto", async () => {
    const p = await call([f, { ...f, fila: 3, lote: "LOT-02", nombre: "Otro nombre" }]);
    expect(p.filas[1]?.error).toContain("contradictorios");
  });
  it("rechaza un mismo producto con varios códigos en un archivo", async () => {
    await expect(call([f, { ...f, fila: 3, codigo: "BEN-02", lote: "LOT-02" }])).rejects.toThrow("varios códigos");
  });
  it("actualiza catálogo sin tocar cantidad inicial ni disponible", async () => {
    await apply(); await apply([{ ...f, nombre: "Bentonita actualizada" }], "catalogo");
    expect((await db.query<{ nombre: string }>("SELECT nombre FROM productos")).rows[0]?.nombre).toBe("Bentonita actualizada");
    expect((await db.query("SELECT cantidad_inicial::float inicial,cantidad_disponible::float disponible FROM producto_lotes")).rows[0]).toEqual({ inicial: 50, disponible: 50 });
  });
  it("no sobrescribe cantidades en alta inicial ni actualización de catálogo", async () => {
    await apply();
    expect((await call([{ ...f, cantidad: 30 }])).filas[0]?.error).toContain("Regularización autorizada");
    expect((await call([{ ...f, cantidad: 30 }], "catalogo")).filas[0]?.error).toContain("Regularización autorizada");
  });
  it("regulariza a cantidad objetivo con motivo y mantiene cantidad inicial", async () => {
    await apply(); await apply([{ ...f, cantidad: 35 }], "regularizacion");
    expect((await db.query("SELECT cantidad_inicial::float inicial,cantidad_disponible::float disponible FROM producto_lotes")).rows[0]).toEqual({ inicial: 50, disponible: 35 });
    const h = (await db.query<{ detalle: VistaAlmacen["filas"]; motivo: string }>("SELECT detalle,motivo FROM importaciones_almacen WHERE modo='regularizacion'")).rows[0];
    expect(h?.motivo).toBe("Prueba aislada");
    expect(h?.detalle[0]?.anterior?.["lote"]).toMatchObject({ cantidad_disponible: 50 });
    expect(h?.detalle[0]?.previsto?.["lote"]).toMatchObject({ cantidad_disponible: 35 });
    await db.exec("RESET ROLE");
    expect((await db.query<{ n: number }>("SELECT count(*)::int n FROM auditoria WHERE tabla='importaciones_almacen'")).rows[0]?.n).toBe(2);
  });
  it("exige motivo al confirmar una regularización", async () => {
    await apply(); const rows = [{ ...f, cantidad: 35 }]; const p = await call(rows, "regularizacion");
    await expect(call(rows, "regularizacion", true, p.huella, "")).rejects.toThrow("motivo");
  });
  it("bloquea cambios desde la vista previa", async () => {
    await apply(); const rows = [{ ...f, cantidad: 35 }]; const p = await call(rows, "regularizacion");
    await db.exec("UPDATE producto_lotes SET cantidad_disponible=40");
    await expect(call(rows, "regularizacion", true, p.huella)).rejects.toThrow("ha cambiado");
  });
  it("revierte incluso escrituras previas si falla el último lote", async () => {
    await db.exec("RESET ROLE; ALTER TABLE producto_lotes ADD CONSTRAINT prueba_fallo CHECK(numero_lote<>'FAIL'); SET ROLE authenticated");
    const rows = [f, { ...f, fila: 3, codigo: "OTRO", nombre: "Otro producto", lote: "FAIL" }]; const p = await call(rows);
    await expect(call(rows, "inicial", true, p.huella)).rejects.toThrow("prueba_fallo");
    await db.exec("ROLLBACK; BEGIN; SET ROLE authenticated");
    expect(await counts()).toEqual({ productos: 0, lotes: 0, importaciones: 0 });
  });
  it("no permite importar a un operario ni a un administrador de otro centro", async () => {
    await db.exec(`SET "test.user"='${operario}'`);
    await expect(call([f])).rejects.toThrow("administrador");
    await db.exec(`ROLLBACK; BEGIN; SET "test.user"='${admin}'; SET ROLE authenticated`);
    await expect(call([{ ...f, centro: "Centro B" }], "inicial", false, "", "", otroCentro)).rejects.toThrow("administrador");
  });
  it("rechaza filas de otro centro y no amplía RLS", async () => {
    expect((await call([{ ...f, centro: "Centro B" }])).filas[0]?.error).toContain("Centro diferente");
    expect((await db.query<{ n: number }>("SELECT count(*)::int n FROM pg_policies WHERE tablename='productos'")).rows[0]?.n).toBe(3);
  });
  it("mantiene historial inmutable para los usuarios", async () => {
    await apply(); await expect(db.exec("UPDATE importaciones_almacen SET motivo='alterado'")).rejects.toThrow("permission denied");
  });
  it("no convierte unidades de lotes históricos", async () => {
    await apply(); expect((await call([{ ...f, unidad: "L" }], "catalogo")).filas[0]?.error).toContain("unidad");
  });
  it("no regulariza lotes bloqueados", async () => {
    await apply(); await db.exec("UPDATE producto_lotes SET estado='bloqueado'");
    expect((await call([{ ...f, cantidad: 35 }], "regularizacion")).filas[0]?.error).toContain("bloqueado");
  });
  it("los productos importados son el catálogo existente consumido por B2", async () => {
    await apply();
    const productos = (await db.query<{ id: string; nombre: string; proveedor: string; unidad: string; tipo: string }>("SELECT id,nombre,proveedor,unidad,tipo FROM productos")).rows;
    const p = productos[0]; if (!p) throw new Error("Producto no creado");
    const rows = construirTablaProductosOrden("B2-01", { version: 1, operaciones: [], productos: [{ id: "linea", operacion_id: "op", producto_id: p.id, cantidad_prevista: 10, unidad: "kg", nombre: p.nombre, proveedor: null }] }, [], { productos, lotes: [] });
    expect(rows[0]).toMatchObject({ producto: "Bentonita", proveedor: "Enartis", cantidad_prevista: "10 kg" });
  });
});