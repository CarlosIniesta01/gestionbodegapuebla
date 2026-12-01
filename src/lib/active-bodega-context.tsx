import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRouterState } from "@tanstack/react-router";
import { listMyBodegas } from "@/lib/api/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import {
  conTiempoLimite,
  esRutaPublica,
  mensajeErrorCentros,
  resolverCentroActivo,
  resolverModoVista,
  type ViewMode,
} from "@/lib/multicentro";

export type BodegaInfo = { id: string; nombre: string; ubicacion?: string };
export type Membership = {
  bodega_id: string;
  role_key: string;
  role_nombre: string;
  bodega: BodegaInfo;
};
export type { ViewMode };

type Ctx = {
  bodegas: Membership[];
  bodegaId?: string;
  bodega?: BodegaInfo;
  setActiveBodegaId: (id: string) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  isGlobal: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: string | null;
  isAdminAnywhere: boolean;
  refetchBodegas: () => Promise<unknown>;
  retryBodegas: () => Promise<unknown>;
};

const ActiveBodegaContext = createContext<Ctx | null>(null);
const LS_BODEGA = "vinea.activeBodegaId";
const LS_VIEW = "vinea.viewMode";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function ActiveBodegaProvider({ children }: { children: ReactNode }) {
  const fn = useServerFn(listMyBodegas);
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mounted, setMounted] = useState(false);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [viewMode, setViewModeState] = useState<ViewMode>("centro");

  useEffect(() => {
    setMounted(true);
    const savedBodega = readStorage(LS_BODEGA);
    if (savedBodega) setActiveId(savedBodega);
    setViewModeState(resolverModoVista(readStorage(LS_VIEW)));
  }, []);

  const queryEnabled = mounted && !esRutaPublica(pathname);
  const q = useQuery({
    queryKey: ["my-bodegas"],
    queryFn: async () => {
      const { data: sess, error: sessError } = await conTiempoLimite(
        supabase.auth.getSession(),
        8_000,
        "Tiempo de espera agotado al comprobar la sesión.",
      );
      if (sessError || !sess.session) {
        throw sessError ?? new Error("Sesión no válida");
      }
      return conTiempoLimite(
        fn(),
        15_000,
        "Tiempo de espera agotado al cargar los centros autorizados.",
      );
    },
    enabled: queryEnabled,
    staleTime: 60_000,
    retry: false,
  });
  const bodegas = (q.data ?? []) as Membership[];

  const resolvedId = resolverCentroActivo(bodegas, activeId, mounted ? readStorage(LS_BODEGA) : null);

  // Reconciliar con membresías
  useEffect(() => {
    if (!mounted || !bodegas.length || !resolvedId) return;
    if (activeId !== resolvedId) {
      setActiveId(resolvedId);
      try { localStorage.setItem(LS_BODEGA, resolvedId); } catch {}
    }
  }, [mounted, bodegas.length, resolvedId, activeId]);

  const setActiveBodegaId = (id: string) => {
    setActiveId(id);
    try { localStorage.setItem(LS_BODEGA, id); } catch {}
    // Invalidar queries dependientes del centro para refrescar mapas, movimientos, etc.
    qc.invalidateQueries({ predicate: (query) => query.queryKey[0] !== "my-bodegas" });
  };
  const setViewMode = (m: ViewMode) => {
    setViewModeState(m);
    try { localStorage.setItem(LS_VIEW, m); } catch {}
    qc.invalidateQueries({ predicate: (query) => query.queryKey[0] !== "my-bodegas" });
  };

  const active = resolvedId ? bodegas.find((b) => b.bodega_id === resolvedId) : undefined;
  const isAdminAnywhere = bodegas.some((b) => b.role_key === "admin");
  const isLoading = queryEnabled ? q.isLoading : false;
  const isError = queryEnabled ? q.isError : false;
  const errorMessage = isError ? mensajeErrorCentros(q.error) : null;

  const value = useMemo<Ctx>(() => ({
    bodegas,
    bodegaId: active?.bodega_id,
    bodega: active?.bodega,
    setActiveBodegaId,
    viewMode,
    setViewMode,
    isGlobal: viewMode === "global",
    isLoading,
    isFetching: q.isFetching,
    isError,
    error: errorMessage,
    isAdminAnywhere,
    refetchBodegas: () => qc.invalidateQueries({ queryKey: ["my-bodegas"] }),
    retryBodegas: () => q.refetch(),
  }), [bodegas, active, viewMode, isLoading, q.isFetching, isError, errorMessage, isAdminAnywhere]);

  return (
    <ActiveBodegaContext.Provider value={value}>
      {children}
    </ActiveBodegaContext.Provider>
  );
}

export function useActiveBodegaContext(): Ctx {
  const ctx = useContext(ActiveBodegaContext);
  if (!ctx) {
    // Fallback inocuo cuando se usa fuera del provider (ej. login)
    return {
      bodegas: [], bodegaId: undefined, bodega: undefined,
      setActiveBodegaId: () => {}, viewMode: "centro", setViewMode: () => {},
      isGlobal: false, isLoading: false, isFetching: false, isError: false, error: null, isAdminAnywhere: false,
      refetchBodegas: async () => undefined,
      retryBodegas: async () => undefined,
    };
  }
  return ctx;
}

// Alias estable usado por componentes.
export const useActiveBodega = useActiveBodegaContext;

