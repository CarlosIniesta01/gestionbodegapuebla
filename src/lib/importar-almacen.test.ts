import { describe, expect, it } from "vitest";
import { columnasAlmacen, fechaAlmacen, interpretarAlmacen, numeroAlmacen } from "./importar-almacen";

const row = ["Carretera de Villacañas", "BEN-01", "Bentonita", "Clarificantes", "Fabricante", "Proveedor", "kg", "L-01", "30/06/2027", "50,5", "10", "5", ""];
describe("Importación Excel enológica", () => {
  it("interpreta los 13 campos, proveedor, kg, caducidad y cantidades españolas", () => {
    const result = interpretarAlmacen([columnasAlmacen, row]);
    expect(result.errores).toEqual([]);
    expect(result.filas[0]).toMatchObject({ centro: "Carretera de Villacañas", codigo: "BEN-01", nombre: "Bentonita", categoria: "clarificantes", fabricante: "Fabricante", proveedor: "Proveedor", unidad: "kg", lote: "L-01", caducidad: "2027-06-30", cantidad: 50.5, minimo: 10, critico: 5, observaciones: "" });
  });
  it("admite litros sin convertir cantidades", () => {
    const r = [...row]; r[6] = "L";
    expect(interpretarAlmacen([columnasAlmacen, r]).filas[0]?.unidad).toBe("L");
  });
  it("permite catálogo sin lote ni cantidad", () => {
    const r = [...row]; r[7] = ""; r[8] = ""; r[9] = "";
    expect(interpretarAlmacen([columnasAlmacen, r]).filas[0]?.cantidad).toBeNull();
  });
  it("rechaza cantidades negativas", () => {
    const r = [...row]; r[9] = "-1";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores).toHaveLength(1);
  });
  it("rechaza cantidad ausente cuando existe lote", () => {
    const r = [...row]; r[9] = "";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores.join()).toContain("Cantidad disponible obligatoria");
  });
  it("rechaza fechas inexistentes sin bloquear la lectura", () => {
    const r = [...row]; r[8] = "31/02/2027";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores.join()).toContain("Fecha de caducidad");
    r[8] = "sin fecha";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores.join()).toContain("Fecha de caducidad");
  });
  it("rechaza unidades ajenas a kg/L", () => {
    const r = [...row]; r[6] = "g";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores).toHaveLength(1);
  });
  it("rechaza stock crítico mayor que el mínimo", () => {
    const r = [...row]; r[11] = "11";
    expect(interpretarAlmacen([columnasAlmacen, r]).errores.join()).toContain("Stock crítico superior");
  });
  it("no interpreta como cantidad un texto ni una fórmula", () => {
    expect(Number.isNaN(numeroAlmacen("=1+2"))).toBe(true);
    expect(Number.isNaN(numeroAlmacen("12kg"))).toBe(true);
    expect(numeroAlmacen("1.234,50")).toBe(1234.5);
  });
  it("acepta fechas numéricas de Excel y conserva el cero", () => {
    expect(fechaAlmacen(45292)).toBe("2024-01-01");
    expect(numeroAlmacen(0)).toBe(0);
  });
  it("detecta encabezados incompletos sin importar filas parcialmente", () => {
    expect(interpretarAlmacen([["Centro", "Producto"], row]).filas).toHaveLength(0);
    expect(interpretarAlmacen([["Centro", "Producto"], row]).errores).toHaveLength(1);
  });
});