export type ViewMode = "centro" | "global";

const PUBLIC_AUTH_PATHS = new Set(["/login", "/pendiente", "/activar-acceso"]);

export function esRutaPublica(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.has(pathname);
}

export function resolverCentroActivo(
  bodegas: ReadonlyArray<{ bodega_id: string }>,
  actual?: string,
  guardado?: string | null,
): string | undefined {
  if (!bodegas.length) return undefined;
  if (actual && bodegas.some((b) => b.bodega_id === actual)) return actual;
  if (guardado && bodegas.some((b) => b.bodega_id === guardado)) return guardado;
  return bodegas[0]?.bodega_id;
}

export function resolverModoVista(guardado?: string | null): ViewMode {
  return guardado === "global" ? "global" : "centro";
}

export function conTiempoLimite<T>(promise: Promise<T>, ms: number, mensaje: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(mensaje)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

export function mensajeErrorCentros(error: unknown): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!raw) return "No se pudieron cargar los centros autorizados.";
  if (/unauthorized|jwt|sesión|session/i.test(raw)) {
    return "Tu sesión no es válida o ha caducado. Vuelve a iniciar sesión o reintenta.";
  }
  return raw;
}