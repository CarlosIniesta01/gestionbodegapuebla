import { useActiveBodegaContext } from "@/lib/active-bodega-context";

export function useActiveBodega() {
  const ctx = useActiveBodegaContext();
  return {
    bodegaId: ctx.bodegaId,
    bodega: ctx.bodega,
    bodegas: ctx.bodegas,
    isLoading: ctx.isLoading,
    isFetching: ctx.isFetching,
    isError: ctx.isError,
    error: ctx.error,
    setActiveBodegaId: ctx.setActiveBodegaId,
    viewMode: ctx.viewMode,
    setViewMode: ctx.setViewMode,
    isGlobal: ctx.isGlobal,
    isAdminAnywhere: ctx.isAdminAnywhere,
    refetchBodegas: ctx.refetchBodegas,
    retryBodegas: ctx.retryBodegas,
  };
}
