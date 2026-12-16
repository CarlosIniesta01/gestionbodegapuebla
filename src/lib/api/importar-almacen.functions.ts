import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { filaAlmacenSchema, modoAlmacen, type VistaAlmacen } from "@/lib/importar-almacen";
import type { Json } from "@/integrations/supabase/types";

export const importarAlmacen = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    bodegaId: z.string().uuid(), filas: z.array(filaAlmacenSchema).min(1).max(2000), modo: modoAlmacen,
    confirmar: z.boolean().default(false), huella: z.string().optional(),
    motivo: z.string().trim().max(500).default(""), archivo: z.string().max(255).default("Pegado desde Excel"),
  }))
  .handler(async ({ data, context }) => {
    const { data: canImport, error: accessError } = await context.supabase.rpc("is_bodega_admin", { _bodega: data.bodegaId });
    if (accessError) throw new Error("No se pudo comprobar el acceso. Reintenta.");
    if (!canImport) throw new Error("Importación reservada al administrador de este centro.");
    const { data: result, error } = await context.supabase.rpc("importar_almacen", {
      _bodega: data.bodegaId, _filas: data.filas as unknown as Json, _modo: data.modo,
      _confirmar: data.confirmar, _huella: data.huella ?? "", _motivo: data.motivo, _archivo: data.archivo,
    });
    if (error) throw new Error(error.message);
    return result as unknown as VistaAlmacen;
  });

export const historialImportacionesAlmacen = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ bodegaId: z.string().uuid(), pagina: z.number().int().min(0).default(0) }))
  .handler(async ({ data, context }) => {
    const from = data.pagina * 20;
    const { data: rows, count, error } = await context.supabase.from("importaciones_almacen")
      .select("id, user_id, modo, archivo, motivo, detalle, created_at", { count: "exact" })
      .eq("bodega_id", data.bodegaId).order("created_at", { ascending: false }).order("id").range(from, from + 19);
    if (error) throw new Error("No se pudo cargar el historial. Reintenta.");
    return { rows: rows ?? [], total: count ?? 0 };
  });