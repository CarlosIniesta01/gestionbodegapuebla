import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileSpreadsheet, History, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { importarAlmacen, historialImportacionesAlmacen } from "@/lib/api/importar-almacen.functions";
import { columnasAlmacen, descargarPlantillaAlmacen, interpretarAlmacen, type ModoAlmacen, type VistaAlmacen } from "@/lib/importar-almacen";

const modos: Record<ModoAlmacen, string> = { inicial: "Alta inicial", catalogo: "Actualizar catálogo", regularizacion: "Regularización autorizada" };
const cantidad = (v: unknown) => typeof v === "number" ? v.toLocaleString("es-ES", { maximumFractionDigits: 3 }) : v == null ? "—" : String(v);
const objeto = (v: unknown): Record<string, unknown> => v && typeof v === "object" ? v as Record<string, unknown> : {};

function TablaVista({ vista }: { vista: VistaAlmacen }) {
  return <div className="max-h-[40vh] overflow-auto border border-border rounded-md"><table className="w-full min-w-[900px] text-xs">
    <thead className="bg-muted sticky top-0"><tr>{["Fila", "Código / Producto", "Lote", "Catálogo", "Acción lote", "Cantidad actual", "Cantidad prevista", "Diferencia", "Estado"].map((h) => <th key={h} className="p-2 text-left">{h}</th>)}</tr></thead>
    <tbody>{vista.filas.map((f, i) => {
      const before = objeto(f.anterior?.["lote"])["cantidad_disponible"];
      const after = objeto(f.previsto?.["lote"])["cantidad_disponible"];
      return <tr key={`${f.fila}-${i}`} className="border-t border-border">
        <td className="p-2">{f.fila}</td><td className="p-2">{f.codigo}<br />{f.nombre}</td><td className="p-2">{f.lote || "—"}</td>
        <td className="p-2">{f.producto}</td><td className="p-2">{f.accion}</td><td className="p-2 tabular-nums">{cantidad(before)}</td><td className="p-2 tabular-nums">{cantidad(after)}</td>
        <td className="p-2 tabular-nums">{typeof after === "number" ? cantidad(after - (typeof before === "number" ? before : 0)) : "—"}</td>
        <td className={f.error ? "p-2 text-destructive" : "p-2 text-muted-foreground"}>{f.error || "Correcto"}
          {!f.error && <details className="mt-1"><summary className="cursor-pointer">Datos anteriores y previstos</summary><pre className="max-w-72 whitespace-pre-wrap text-[11px]">{JSON.stringify({ anterior: f.anterior, previsto: f.previsto }, null, 2)}</pre></details>}
        </td>
      </tr>;
    })}</tbody></table></div>;
}

export function ImportarAlmacenDialog({ bodegaId, centro, open, onOpenChange }: { bodegaId: string; centro: string; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [modo, setModo] = useState<ModoAlmacen>("inicial");
  const [texto, setTexto] = useState("");
  const [matriz, setMatriz] = useState<unknown[][]>([]);
  const [archivo, setArchivo] = useState("Pegado desde Excel");
  const [vista, setVista] = useState<VistaAlmacen | null>(null);
  const [motivo, setMotivo] = useState("");
  const [autorizado, setAutorizado] = useState(false);
  const [error, setError] = useState("");
  const [historial, setHistorial] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const version = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const importar = useServerFn(importarAlmacen);
  const listar = useServerFn(historialImportacionesAlmacen);
  const parsed = useMemo(() => matriz.length ? interpretarAlmacen(matriz) : { filas: [], errores: [] }, [matriz]);
  const hist = useQuery({ queryKey: ["importaciones-almacen", bodegaId, pagina], queryFn: () => listar({ data: { bodegaId, pagina } }), enabled: open && historial });
  const resetPreview = () => { version.current++; setVista(null); setError(""); setAutorizado(false); };
  const mut = useMutation({
    mutationFn: async ({ confirmar }: { confirmar: boolean }) => {
      const current = version.current;
      const result = await importar({ data: { bodegaId, filas: parsed.filas, modo, confirmar, ...(vista ? { huella: vista.huella } : {}), motivo, archivo } });
      return { result, current };
    },
    onSuccess: ({ result, current }) => {
      if (current !== version.current) return;
      setVista(result); setError("");
      if (result.aplicada) void qc.invalidateQueries();
    },
    onError: (e: Error) => { setError(e.message); setVista(null); },
  });
  const cargar = async (file: File) => {
    resetPreview(); setOcupado(true);
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("El archivo supera 5 MB.");
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true });
      const name = wb.SheetNames[0]; const sheet = name ? wb.Sheets[name] : undefined;
      if (!sheet) throw new Error("El archivo no contiene una hoja válida.");
      setMatriz(XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: "" }));
      setTexto(""); setArchivo(file.name);
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo leer el archivo."); setMatriz([]); }
    finally { setOcupado(false); if (input.current) input.current.value = ""; }
  };
  const busy = mut.isPending || ocupado;
  const errores = vista?.filas.filter((f) => f.error).length ?? 0;
  const cambios = vista?.filas.filter((f) => f.producto !== "Sin cambios" || !["Sin cambios", "Sin lote"].includes(f.accion)).length ?? 0;

  return <Dialog open={open} onOpenChange={(v) => { if (!busy) { resetPreview(); onOpenChange(v); } }}>
    <DialogContent className="sm:max-w-6xl max-h-[92dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>Importar Almacén Enológico · {centro}</DialogTitle><DialogDescription>{modos[modo]}</DialogDescription></DialogHeader>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => void descargarPlantillaAlmacen(centro).catch(() => setError("No se pudo descargar la plantilla."))}><Download className="size-4 mr-2" />Plantilla Excel</Button>
        <Button variant="outline" disabled={busy || historial} onClick={() => input.current?.click()}><Upload className="size-4 mr-2" />Subir archivo</Button>
        <input ref={input} type="file" accept=".xlsx,.xls,.csv" aria-label="Archivo del almacén" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void cargar(f); }} />
        <Button variant="outline" disabled={busy} onClick={() => setHistorial((v) => !v)}><History className="size-4 mr-2" />{historial ? "Volver a importar" : "Historial"}</Button>
      </div>
      {historial ? <div className="space-y-3">
        {hist.isPending && <p>Cargando historial…</p>}
        {hist.isError && <div role="alert">{hist.error.message}<Button variant="outline" onClick={() => void hist.refetch()}>Reintentar</Button></div>}
        {hist.data?.rows.map((h) => <details key={h.id} className="border-b border-border py-3">
          <summary className="cursor-pointer text-sm">{new Date(h.created_at).toLocaleString("es-ES")} · {modos[h.modo as ModoAlmacen]} · {h.archivo}</summary>
          <p className="text-sm my-2">Motivo: {h.motivo} · Autor: {h.user_id}</p>
          <TablaVista vista={{ filas: h.detalle as unknown as VistaAlmacen["filas"], huella: "", repetida: false }} />
        </details>)}
        {hist.data?.total === 0 && <p className="text-muted-foreground">Sin importaciones.</p>}
        <div className="flex items-center gap-3"><Button variant="outline" disabled={!pagina} onClick={() => setPagina((p) => p - 1)}>Anterior</Button><span>Página {pagina + 1}</span><Button variant="outline" disabled={(pagina + 1) * 20 >= (hist.data?.total ?? 0)} onClick={() => setPagina((p) => p + 1)}>Siguiente</Button></div>
      </div> : <>
        <Tabs value={modo} onValueChange={(v) => { setModo(v as ModoAlmacen); resetPreview(); }}><TabsList className="flex h-auto flex-wrap">{Object.entries(modos).map(([key, label]) => <TabsTrigger disabled={busy} key={key} value={key}>{label}</TabsTrigger>)}</TabsList></Tabs>
        <div><Label htmlFor="almacen-pegado">Datos pegados desde Excel</Label><Textarea id="almacen-pegado" disabled={busy} rows={4} value={texto} className="font-mono text-xs mt-2" placeholder={columnasAlmacen.join("\t")} onChange={(e) => { resetPreview(); setTexto(e.target.value); setArchivo("Pegado desde Excel"); setMatriz(e.target.value.split(/\r?\n/).map((line) => line.split("\t"))); }} /></div>
        <span className="text-xs text-muted-foreground">{archivo} · {parsed.filas.length} filas válidas</span>
        {parsed.errores.length > 0 && <div role="alert" className="text-sm text-destructive max-h-32 overflow-auto">{parsed.errores.map((e) => <p key={e}>{e}</p>)}</div>}
        {vista?.repetida && <p role="status">Este contenido ya se importó. No se aplicarán cambios.</p>}
        {vista && !vista.repetida && <><p role="status" className="text-sm">{vista.aplicada ? "Importación completada y auditada." : `${cambios} filas con cambios · ${errores} errores`}</p><TablaVista vista={vista} /></>}
        {!vista?.aplicada && <div><Label htmlFor="almacen-motivo">Motivo</Label><Textarea id="almacen-motivo" maxLength={500} disabled={busy} rows={2} value={motivo} onChange={(e) => setMotivo(e.target.value)} className="mt-2" /></div>}
        {modo === "regularizacion" && !vista?.aplicada && <div className="flex items-start gap-2"><Checkbox id="almacen-autorizacion" disabled={busy} checked={autorizado} onCheckedChange={(v) => setAutorizado(v === true)} /><Label htmlFor="almacen-autorizacion">Autorizo expresamente las cantidades previstas y su registro en el historial.</Label></div>}
        <DialogFooter><Button variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>Cerrar</Button><Button variant="outline" disabled={busy || !parsed.filas.length || !!parsed.errores.length || parsed.filas.length > 2000} onClick={() => mut.mutate({ confirmar: false })}><FileSpreadsheet className="size-4 mr-2" />{mut.isPending ? "Procesando…" : "Previsualizar"}</Button><Button disabled={busy || !vista || !!errores || !cambios || vista.repetida || vista.aplicada || motivo.trim().length < 3 || (modo === "regularizacion" && !autorizado)} onClick={() => mut.mutate({ confirmar: true })}>Confirmar importación</Button></DialogFooter>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </DialogContent>
  </Dialog>;
}