import { createFileRoute, Outlet, redirect, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useActiveBodega } from "@/hooks/use-active-bodega";
import { conTiempoLimite } from "@/lib/multicentro";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data: sessData } = await conTiempoLimite(
      supabase.auth.getSession(),
      8_000,
      "Tiempo de espera agotado al comprobar la sesión.",
    );
    if (!sessData.session) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }

    const { data, error } = await conTiempoLimite(
      supabase.auth.getUser(),
      10_000,
      "No se pudo verificar tu sesión con el servidor.",
    );
    if (error || !data.user) {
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
