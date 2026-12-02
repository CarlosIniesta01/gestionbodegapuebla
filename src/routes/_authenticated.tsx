import { createFileRoute, Outlet, redirect, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useActiveBodega } from "@/hooks/use-active-bodega";
import { conTiempoLimite } from "@/lib/multicentro";

const CODIGOS_SESION_INVALIDA = new Set([
  "session_not_found",
  "session_expired",
  "bad_jwt",
  "invalid_jwt",
  "user_not_found",
  "user_banned",
  "refresh_token_not_found",
  "refresh_token_already_used",
]);

export function esErrorSesionInvalida(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: unknown; status?: unknown; code?: unknown };
  const name = typeof err.name === "string" ? err.name : "";
  const status = typeof err.status === "number" ? err.status : undefined;
  const code = typeof err.code === "string" ? err.code : "";

  if (name === "AuthRetryableFetchError" || name === "AuthUnknownError") return false;
  if (status === 0 || status === 408 || status === 429 || (status !== undefined && status >= 500)) {
    return false;
  }
  if (name === "AuthSessionMissingError" || name === "AuthInvalidJwtError") return true;
  if (code && CODIGOS_SESION_INVALIDA.has(code)) return true;
  if (status === 401 || status === 403) return true;
  return false;
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data: sessData, error: sessError } = await conTiempoLimite(
      supabase.auth.getSession(),
      8_000,
      "Tiempo de espera agotado al comprobar la sesión.",
    );
    if (sessError) {
      if (esErrorSesionInvalida(sessError)) {
        await supabase.auth.signOut();
        throw redirect({ to: "/login", search: { redirect: location.href } });
      }
      throw new Error(
        `Error temporal al comprobar tu sesión (${sessError.message || "error de conexión"}).`,
      );
    }
    if (!sessData.session) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }

    const { data, error } = await conTiempoLimite(
      supabase.auth.getUser(),
      10_000,
      "No se pudo verificar tu sesión con el servidor.",
    );
    if (error) {
      if (esErrorSesionInvalida(error)) {
        await supabase.auth.signOut();
        throw redirect({ to: "/login", search: { redirect: location.href } });
      }
      throw new Error(
        `Error temporal al verificar tu sesión con el servidor (${error.message || "error de conexión"}).`,
      );
    }
    if (!data.user) {
      await supabase.auth.signOut();
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }

    // Check if user has at least one active membership; otherwise send to pending page.
    const { data: memberships, error: membershipsError } = await conTiempoLimite(
      Promise.resolve(
        supabase
          .from("memberships")
          .select("id, estado")
          .eq("user_id", data.user.id)
          .eq("estado", "activo")
          .limit(1),
      ),
      10_000,
      "Tiempo de espera agotado al comprobar tus centros autorizados.",
    );
    if (membershipsError) {
      throw new Error(`No se pudieron comprobar tus centros autorizados: ${membershipsError.message}`);
    }

    if (!memberships || memberships.length === 0) {
      throw redirect({ to: "/pendiente" });
    }
  },
  pendingComponent: () => (
    <div className="p-6 text-sm text-muted-foreground">Comprobando sesión y centros…</div>
  ),
  errorComponent: AuthRouteError,
  component: AuthenticatedLayout,
});

function AuthRouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const navigate = useNavigate();
  const message = error instanceof Error ? error.message : String(error ?? "");
  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="rounded-lg border border-destructive/40 bg-card p-5 space-y-3" role="alert">
        <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
          <AlertTriangle className="size-4 shrink-0" />
          <span>No se pudo iniciar la sesión operativa</span>
        </div>
        <p className="text-sm text-muted-foreground">{message || "Error inesperado al cargar tu acceso."}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { reset(); router.invalidate(); }}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
          >
            <RefreshCw className="size-3.5" /> Reintentar
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/login", search: { redirect: "/" }, replace: true })}
            className="inline-flex items-center h-9 px-3 rounded-md border border-input bg-background text-sm hover:bg-accent"
          >
            Ir a iniciar sesión
          </button>
        </div>
      </div>
    </div>
  );
}

function AuthenticatedLayout() {
  const { isError, error, isFetching, retryBodegas } = useActiveBodega();
  if (isError) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="rounded-lg border border-destructive/40 bg-card p-5 space-y-3" role="alert">
          <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
            <AlertTriangle className="size-4 shrink-0" />
            <span>Error al cargar los centros autorizados</span>
          </div>
          <p className="text-sm text-muted-foreground">{error ?? "No se pudo recuperar la lista de centros."}</p>
          <button
            type="button"
            disabled={isFetching}
            onClick={() => void retryBodegas()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
          >
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {isFetching ? "Reintentando…" : "Reintentar"}
          </button>
        </div>
      </div>
    );
  }
  return <Outlet />;
}
