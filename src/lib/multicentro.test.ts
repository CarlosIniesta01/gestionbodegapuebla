import { describe, it, expect } from "vitest";
import {
  esRutaPublica,
  resolverCentroActivo,
  resolverModoVista,
  conTiempoLimite,
  mensajeErrorCentros,
} from "./multicentro";

const CENTROS_ADMIN = [
  { bodega_id: "b4851aa5-d2f0-44cc-a2a3-bd4eaab8ac10" }, // Carretera de Villacañas
  { bodega_id: "6cf9a191-0653-4788-8c3e-7d672df23e3c" }, // Finca la Blanca
  { bodega_id: "2e326c62-b3af-4d05-a69f-51aeff32cce9" }, // Princesa 82
  { bodega_id: "eebeb69f-cb1c-4265-a8df-1dc1876db218" }, // Bodega Miguel Esteban
  { bodega_id: "7cbefa95-9daf-483e-bb84-05bff3287aa8" }, // Alcoholera
];

const CENTROS_OPERARIO = [
  { bodega_id: "b4851aa5-d2f0-44cc-a2a3-bd4eaab8ac10" }, // Carretera de Villacañas
];

describe("Resolución y recuperación multicentro", () => {
  it("restaura el centro guardado al recargar si está autorizado para el usuario", () => {
    expect(
      resolverCentroActivo(CENTROS_ADMIN, undefined, "2e326c62-b3af-4d05-a69f-51aeff32cce9"),
    ).toBe("2e326c62-b3af-4d05-a69f-51aeff32cce9");
  });

  it("mantiene el centro activo actual si sigue autorizado", () => {
    expect(
      resolverCentroActivo(
        CENTROS_ADMIN,
        "7cbefa95-9daf-483e-bb84-05bff3287aa8",
        "6cf9a191-0653-4788-8c3e-7d672df23e3c",
      ),
    ).toBe("7cbefa95-9daf-483e-bb84-05bff3287aa8");
  });

  it("impide que un operario herede un centro no autorizado guardado en localStorage", () => {
    expect(
      resolverCentroActivo(CENTROS_OPERARIO, undefined, "7cbefa95-9daf-483e-bb84-05bff3287aa8"),
    ).toBe("b4851aa5-d2f0-44cc-a2a3-bd4eaab8ac10");
  });

  it("devuelve undefined cuando el usuario no tiene centros activos", () => {
    expect(resolverCentroActivo([], undefined, "b4851aa5-d2f0-44cc-a2a3-bd4eaab8ac10")).toBeUndefined();
  });

  it("valida el modo de vista guardado y cae a centro ante valores inválidos", () => {
    expect(resolverModoVista("global")).toBe("global");
    expect(resolverModoVista("centro")).toBe("centro");
    expect(resolverModoVista("otro")).toBe("centro");
    expect(resolverModoVista(null)).toBe("centro");
  });

  it("distingue las rutas públicas de autenticación de las rutas operativas", () => {
    expect(esRutaPublica("/login")).toBe(true);
    expect(esRutaPublica("/pendiente")).toBe(true);
    expect(esRutaPublica("/activar-acceso")).toBe(true);
    expect(esRutaPublica("/")).toBe(false);
    expect(esRutaPublica("/operativa")).toBe(false);
  });

  it("aborta con error identificable si la carga de centros supera el tiempo límite", async () => {
    const never = new Promise<string>(() => {});
    await expect(conTiempoLimite(never, 20, "Tiempo agotado")).rejects.toThrow("Tiempo agotado");
  });

  it("traduce errores de sesión en un mensaje identificable", () => {
    expect(mensajeErrorCentros(new Error("Unauthorized: Invalid token"))).toContain("sesión");
    expect(mensajeErrorCentros(new Error("Fallo de red"))).toBe("Fallo de red");
  });
});