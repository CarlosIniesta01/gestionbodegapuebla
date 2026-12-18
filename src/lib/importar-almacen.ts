import { z } from "zod";

export const columnasAlmacen = ["Centro", "Código de producto", "Nombre del producto", "Categoría", "Fabricante", "Proveedor", "Unidad (kg/L)", "Lote", "Fecha de caducidad", "Cantidad disponible", "Stock mínimo", "Stock crítico", "Observaciones"];
export const categoriasAlmacen = ["levaduras", "nutrientes", "clarificantes", "estabilizantes", "enzimas", "limpieza", "laboratorio", "aditivos", "consumibles", "otro"] as const;
export const modoAlmacen = z.enum(["inicial", "catalogo", "regularizacion"]);
export const filaAlmacenSchema = z.object({
  fila: z.number().int().positive(), centro: z.string().trim().min(1).max(120),
  codigo: z.string().trim().min(1).max(80), nombre: z.string().trim().min(1).max(120),
  categoria: z.enum(categoriasAlmacen), fabricante: z.string().trim().max(120),
  proveedor: z.string().trim().max(120), unidad: z.enum(["kg", "L"]),
  lote: z.string().trim().max(80), caducidad: z.string().nullable(),
  cantidad: z.number().finite().min(0).nullable(), minimo: z.number().finite().min(0).nullable(),
  critico: z.number().finite().min(0).nullable(), observaciones: z.string().trim().max(500),
}).superRefine((f, ctx) => {
  if (f.lote && f.cantidad === null) ctx.addIssue({ code: "custom", message: "Cantidad disponible obligatoria para el lote" });
  if (!f.lote && (f.cantidad !== null || f.caducidad)) ctx.addIssue({ code: "custom", message: "Cantidad o caducidad sin lote" });
  if (f.caducidad) {
    const date = new Date(f.caducidad);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.caducidad) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== f.caducidad) ctx.addIssue({ code: "custom", message: "Fecha de caducidad no válida" });
  }
  if (f.minimo !== null && f.critico !== null && f.critico > f.minimo) ctx.addIssue({ code: "custom", message: "Stock crítico superior al mínimo" });
});
export type FilaAlmacen = z.infer<typeof filaAlmacenSchema>;
export type ModoAlmacen = z.infer<typeof modoAlmacen>;
type ValorAlmacen = string | number | boolean | null | { [key: string]: ValorAlmacen } | ValorAlmacen[];
export type VistaAlmacen = { filas: { fila: number; codigo: string; nombre: string; lote: string; producto: string; accion: string; anterior: Record<string, ValorAlmacen> | null; previsto: Record<string, ValorAlmacen> | null; error: string | null }[]; huella: string; repetida: boolean; aplicada?: boolean };
const normal = (s: unknown) => String(s ?? "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function numeroAlmacen(v: unknown): number | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  if (typeof v === "number") return v;
  const clean = s.replace(/\s/g, "");
  if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(clean) && !/^-?\d+(?:\.\d+)?$/.test(clean)) return NaN;
  return Number(clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean);
}

export function fechaAlmacen(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "number") return new Date(Date.UTC(1899, 11, 30) + v * 86400000).toISOString().slice(0, 10);
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  return m ? `${m[3]}-${m[2]?.padStart(2, "0")}-${m[1]?.padStart(2, "0")}` : s;
}

export function interpretarAlmacen(matriz: unknown[][]) {
  const header = matriz[0] ?? [];
  const indices = columnasAlmacen.map((h) => header.findIndex((v) => normal(v) === normal(h)));
  const errores: string[] = [];
  if (indices.some((i) => i < 0)) return { filas: [] as FilaAlmacen[], errores: ["Faltan columnas: " + columnasAlmacen.filter((_, i) => (indices[i] ?? -1) < 0).join(", ")] };
  const filas: FilaAlmacen[] = [];
  matriz.slice(1).forEach((r, i) => {
    if (!r.some((v) => String(v ?? "").trim())) return;
    const cell = (n: number) => r[indices[n] ?? -1];
    const text = (n: number) => String(cell(n) ?? "").trim();
    const parsed = filaAlmacenSchema.safeParse({ fila: i + 2, centro: text(0), codigo: text(1), nombre: text(2), categoria: normal(cell(3)), fabricante: text(4), proveedor: text(5), unidad: normal(cell(6)) === "l" ? "L" : text(6), lote: text(7), caducidad: fechaAlmacen(cell(8)), cantidad: numeroAlmacen(cell(9)), minimo: numeroAlmacen(cell(10)), critico: numeroAlmacen(cell(11)), observaciones: text(12) });
    if (parsed.success) filas.push(parsed.data);
    else errores.push(`Fila ${i + 2}: ${parsed.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ")}`);
  });
  return { filas, errores };
}

export async function descargarPlantillaAlmacen(centro: string) {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([columnasAlmacen, [centro, ...Array<string>(12).fill("")]]);
  ws["!cols"] = columnasAlmacen.map((h) => ({ wch: Math.max(h.length + 2, 18) }));
  ws["!autofilter"] = { ref: "A1:M1" };
  XLSX.utils.book_append_sheet(wb, ws, "Almacén enológico");
  XLSX.writeFile(wb, "Vinea_Control_plantilla_almacen.xlsx");
}