import { describe, expect, it } from "vitest";
import {
  compatibles,
  validarMultioperacion,
  validarUsoLote,
  cantidadEnUnidadLote,
  unidadDesdeCatalogo,
  proveedorDesdeCatalogo,
  caducidadDesdeLote,
  construirTablaProductosOrden,
  type MultioperacionGuardada,
} from "./multioperacion";
import type { ContextoPlanificacion } from "./plantillas-trabajo";
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const operaciones = [1, 2, 3].map((n) => ({ id: id(n), codigo: `F08-0${n}`, tipo_formulario: "producto" }));
const plan = { plantilla_id: "clarificacion", plantilla_version: 1, naturaleza: "prevision", litros_previstos: 40000, parametros: {}, productos: [] };
const input = { version: 1, operaciones: operaciones.map((o) => ({ operacion_id: o.id, planificacion: plan })), productos: [1, 2, 3].map((n) => ({ id: id(n + 10), operacion_id: id(n), producto_id: id(n + 20), cantidad_prevista: n * 10, unidad: "kg" })) };
const contexto: ContextoPlanificacion = { depositos: [], productos: [1, 2, 3].map((n) => ({ id: id(n + 20), nombre: `P${n}`, tipo: "enologico", unidad: "kg" })), lotes: [], analiticas: [] };
describe("B2 orden única multioperación", () => {
  it("recupera tres operaciones y tres productos sin exigir lote ni caducidad al planificar", () => {
    const op0 = operaciones[0]!;
    const { multi, planes } = validarMultioperacion(JSON.parse(JSON.stringify(input)), op0, operaciones, contexto);
    expect(multi.productos).toHaveLength(3); expect(planes).toHaveLength(3); expect(multi.productos[2]?.cantidad_prevista).toBe(30);
  });
  it("rechaza cantidades previstas negativas", () => expect(() => validarMultioperacion({ ...input, productos: [{ ...input.productos[0]!, cantidad_prevista: -1 }] }, operaciones[0]!, operaciones, contexto)).toThrow());
  it("rechaza producto ajeno al centro", () => expect(() => validarMultioperacion(input, operaciones[0]!, operaciones, { ...contexto, productos: [] })).toThrow("centro"));
  it("impide operaciones repetidas", () => expect(() => validarMultioperacion({ ...input, operaciones: [input.operaciones[0]!, input.operaciones[0]!] }, operaciones[0]!, operaciones, contexto)).toThrow("repitas"));
  it("impide productos enlazados a otra orden", () => expect(() => validarMultioperacion({ ...input, productos: [{ ...input.productos[0]!, operacion_id: id(100) }] }, operaciones[0]!, operaciones, contexto)).toThrow("vinculado"));
  it.each(["carga", "descarga", "embotellado", "traslado_intercentros"])("no absorbe formulario especializado %s", (tipo) => expect(compatibles(operaciones[0]!, { codigo: "F08-01", tipo_formulario: tipo })).toBe(false));
  it("no combina topologías de trasiego y tratamiento", () => expect(compatibles(operaciones[0]!, { codigo: "F06-01", tipo_formulario: "trasiego" })).toBe(false));
});
describe("Integración con catálogo del almacén enológico y tabla de 6 columnas", () => {
  const catalogoContexto: ContextoPlanificacion = {
    depositos: [{ id: id(50), codigo: "D-01", capacidad: 60000, litros: 40000, contenidos: [] }],
    productos: [
      { id: id(21), nombre: "Bentonita sódica", tipo: "enologico", unidad: "kg", proveedor: "Enartis" },
      { id: id(22), nombre: "Gelatina líquida", tipo: "enologico", unidad: "L", proveedor: null, fabricante: "Laffort" },
      { id: id(23), nombre: "Silica sol", tipo: "enologico", unidad: "mL", proveedor: null, fabricante: null },
    ],
    lotes: [
      { id: id(31), producto_id: id(21), numero_lote: "LOT-BEN-01", estado: "disponible", fecha_caducidad: "2027-06-30", unidad: "kg", cantidad_disponible: 50, proveedor: "Enartis" },
      { id: id(32), producto_id: id(22), numero_lote: "LOT-GEL-02", estado: "disponible", fecha_caducidad: "2027-03-15", unidad: "L", cantidad_disponible: 30, proveedor: "Laffort" },
      { id: id(33), producto_id: id(23), numero_lote: "LOT-SIL-03", estado: "disponible", fecha_caducidad: "2027-09-01", unidad: "mL", cantidad_disponible: 25000, proveedor: "Agrovin" },
    ],
    analiticas: [],
  };
  it("recupera automáticamente unidad desde el catálogo", () => {
    expect(unidadDesdeCatalogo("kg")).toBe("kg");
    expect(unidadDesdeCatalogo("g")).toBe("kg");
    expect(unidadDesdeCatalogo("L")).toBe("L");
    expect(unidadDesdeCatalogo("mL")).toBe("L");
    expect(unidadDesdeCatalogo("litros")).toBe("L");
    expect(unidadDesdeCatalogo("unidades")).toBeNull();
  });
  it("recupera proveedor desde producto, fabricante o lote del catálogo", () => {
    expect(proveedorDesdeCatalogo(catalogoContexto.productos[0], catalogoContexto.lotes)).toBe("Enartis");
    expect(proveedorDesdeCatalogo(catalogoContexto.productos[1], catalogoContexto.lotes)).toBe("Laffort");
    expect(proveedorDesdeCatalogo(catalogoContexto.productos[2], catalogoContexto.lotes)).toBe("Agrovin");
  });
  it("recupera caducidad automáticamente desde el lote seleccionado", () => {
    expect(caducidadDesdeLote(catalogoContexto.lotes[0])).toBe("2027-06-30");
    expect(caducidadDesdeLote({ fecha_caducidad: null })).toBe("");
  });
  it("valida una orden única con 3 operaciones y 3 productos y construye la tabla completa antes y después de la ejecución del operario", () => {
    const ops3 = [
      { id: id(1), codigo: "F08-01", nombre: "Clarificación con bentonita", tipo_formulario: "producto" },
      { id: id(2), codigo: "F08-02", nombre: "Clarificación proteica", tipo_formulario: "producto" },
      { id: id(3), codigo: "F08-03", nombre: "Estabilización coloidal", tipo_formulario: "producto" },
    ];
    const ordenInput = {
      version: 1 as const,
      operaciones: ops3.map((o) => ({ operacion_id: o.id, planificacion: plan })),
      productos: [
        { id: id(11), operacion_id: id(1), producto_id: id(21), cantidad_prevista: 20, unidad: unidadDesdeCatalogo(catalogoContexto.productos[0]!.unidad)! },
        { id: id(12), operacion_id: id(2), producto_id: id(22), cantidad_prevista: 12.5, unidad: unidadDesdeCatalogo(catalogoContexto.productos[1]!.unidad)! },
        { id: id(13), operacion_id: id(3), producto_id: id(23), cantidad_prevista: 5, unidad: unidadDesdeCatalogo(catalogoContexto.productos[2]!.unidad)! },
      ],
    };
    const { multi, planes } = validarMultioperacion(ordenInput, ops3[0]!, ops3, catalogoContexto);
    expect(planes).toHaveLength(3);
    expect(multi.productos.map((p) => p.unidad)).toEqual(["kg", "L", "L"]);

    const guardada: MultioperacionGuardada = {
      version: 1,
      operaciones: ops3.map((o, idx) => ({
        operacion_id: o.id,
        codigo: o.codigo,
        nombre: o.nombre,
        planificacion: { ...planes[idx]!, productos: [] },
      })),
      productos: multi.productos.map((p) => {
        const prod = catalogoContexto.productos.find((r) => r.id === p.producto_id);
        return { ...p, nombre: prod?.nombre ?? "", proveedor: proveedorDesdeCatalogo(prod, catalogoContexto.lotes) };
      }),
    };

    const trabajoId = "12345678-1111-4111-8111-1234567890ab";
    const tablaPlanificada = construirTablaProductosOrden(trabajoId, guardada, [], catalogoContexto);
    expect(tablaPlanificada).toHaveLength(3);
    expect(tablaPlanificada[0]).toMatchObject({ numero_trabajo: "#12345678", operacion_codigo: "F08-01", producto: "Bentonita sódica", proveedor: "Enartis", cantidad_prevista: "20 kg", registros: [] });
    expect(tablaPlanificada[1]).toMatchObject({ numero_trabajo: "#12345678", operacion_codigo: "F08-02", producto: "Gelatina líquida", proveedor: "Laffort", cantidad_prevista: "12.5 L", registros: [] });
    expect(tablaPlanificada[2]).toMatchObject({ numero_trabajo: "#12345678", operacion_codigo: "F08-03", producto: "Silica sol", proveedor: "Agrovin", cantidad_prevista: "5 L", registros: [] });

    // Validación de uso preliminar por el operario en los 3 productos sin alterar la previsión
    const hoy = "2026-12-03";
    expect(validarUsoLote(19.5, "kg", { ...catalogoContexto.lotes[0]!, unidad: "kg", cantidad_disponible: 50 }, caducidadDesdeLote(catalogoContexto.lotes[0]), hoy)).toBe(19.5);
    expect(validarUsoLote(12.5, "L", { ...catalogoContexto.lotes[1]!, unidad: "L", cantidad_disponible: 30 }, caducidadDesdeLote(catalogoContexto.lotes[1]), hoy)).toBe(12.5);
    expect(validarUsoLote(5, "L", { ...catalogoContexto.lotes[2]!, unidad: "mL", cantidad_disponible: 25000 }, caducidadDesdeLote(catalogoContexto.lotes[2]), hoy)).toBe(5000);

    const tablaEjecutada = construirTablaProductosOrden(
      trabajoId,
      guardada,
      [{
        tipo: "b2_uso_preliminar",
        user_id: id(99),
        created_at: "2026-12-03T16:40:00.000Z",
        meta: {
          registro_id: id(88),
          usos: [
            { linea_id: id(11), lote_id: id(31), cantidad_real: 19.5, fecha_caducidad: caducidadDesdeLote(catalogoContexto.lotes[0]) },
            { linea_id: id(12), lote_id: id(32), cantidad_real: 12.5, fecha_caducidad: caducidadDesdeLote(catalogoContexto.lotes[1]) },
            { linea_id: id(13), lote_id: id(33), cantidad_real: 5, fecha_caducidad: caducidadDesdeLote(catalogoContexto.lotes[2]) },
          ],
        },
      }],
      catalogoContexto,
    );
    expect(tablaEjecutada[0]?.registros[0]).toMatchObject({ lote: "LOT-BEN-01", cantidad_real: 19.5, caducidad: "2027-06-30" });
    expect(tablaEjecutada[1]?.registros[0]).toMatchObject({ lote: "LOT-GEL-02", cantidad_real: 12.5, caducidad: "2027-03-15" });
    expect(tablaEjecutada[2]?.registros[0]).toMatchObject({ lote: "LOT-SIL-03", cantidad_real: 5, caducidad: "2027-09-01" });
    expect(guardada.productos[0]?.cantidad_prevista).toBe(20);
  });
});
describe("Cantidades reales sin alterar la previsión", () => {
  const lote = { unidad: "kg", estado: "disponible", cantidad_disponible: 20, fecha_caducidad: "2027-01-01" };
  it("admite varios lotes del mismo producto con cantidades independientes", () => {
    expect(validarUsoLote(12, "kg", lote, "2027-01-01", "2026-11-19")).toBe(12);
    expect(validarUsoLote(8, "kg", { ...lote, cantidad_disponible: 8 }, "2027-01-01", "2026-11-19")).toBe(8);
    expect(input.productos[0].cantidad_prevista).toBe(10);
  });
  it("convierte 2 kg exactamente a 2000 g", () => expect(cantidadEnUnidadLote(2, "kg", "g")).toBe(2000));
  it("convierte 2 L exactamente a 2000 mL", () => expect(cantidadEnUnidadLote(2, "L", "mL")).toBe(2000));
  it("rechaza disponibilidad insuficiente", () => expect(() => validarUsoLote(21, "kg", lote, "2027-01-01", "2026-11-19")).toThrow("disponibilidad"));
  it("rechaza lote bloqueado", () => expect(() => validarUsoLote(1, "kg", { ...lote, estado: "bloqueado" }, "2027-01-01", "2026-11-19")).toThrow("bloqueado"));
  it("rechaza caducidad vencida", () => expect(() => validarUsoLote(1, "kg", { ...lote, fecha_caducidad: "2026-01-01" }, "2026-01-01", "2026-11-19")).toThrow("caducidad"));
  it("no permite cambiar una caducidad registrada", () => expect(() => validarUsoLote(1, "kg", lote, "2027-02-01", "2026-11-19")).toThrow("caducidad"));
  it("exige verificar fecha cuando el almacén no la tiene", () => expect(() => validarUsoLote(1, "kg", { ...lote, fecha_caducidad: null }, "", "2026-11-19")).toThrow("caducidad"));
  it("no convierte masa a volumen sin una equivalencia", () => expect(() => cantidadEnUnidadLote(1, "kg", "L")).toThrow("compatible"));
});