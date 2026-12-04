export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      analiticas_lote: {
        Row: {
          autorizado_por: string | null
          bodega_id: string
          created_at: string
          created_by: string | null
          deposito_id: string | null
          evento_id: string | null
          fecha: string
          id: string
          lote_id: string
          maximo: number | null
          metodo: string | null
          minimo: number | null
          motivo_autorizacion: string | null
          obligatorio: boolean
          observaciones: string | null
          orden_logistica_id: string | null
          orden_num: number
          parametro: string
          plantilla_id: string | null
          producto_id: string | null
          realizado_por: string | null
          resultado_estado: Database["public"]["Enums"]["analitica_estado"]
          unidad: string | null
          updated_at: string
          updated_by: string | null
          valor: number | null
          valor_texto: string | null
        }
        ComputedFields: never
        Insert: {
          autorizado_por?: string | null
          bodega_id: string
          created_at?: string
          created_by?: string | null
          deposito_id?: string | null
          evento_id?: string | null
          fecha?: string
          id?: string
          lote_id: string
          maximo?: number | null
          metodo?: string | null
          minimo?: number | null
          motivo_autorizacion?: string | null
          obligatorio?: boolean
          observaciones?: string | null
          orden_logistica_id?: string | null
          orden_num?: number
          parametro: string
          plantilla_id?: string | null
          producto_id?: string | null
          realizado_por?: string | null
          resultado_estado?: Database["public"]["Enums"]["analitica_estado"]
          unidad?: string | null
          updated_at?: string
          updated_by?: string | null
          valor?: number | null
          valor_texto?: string | null
        }
        Update: {
          autorizado_por?: string | null
          bodega_id?: string
          created_at?: string
          created_by?: string | null
          deposito_id?: string | null
          evento_id?: string | null
          fecha?: string
          id?: string
          lote_id?: string
          maximo?: number | null
          metodo?: string | null
          minimo?: number | null
          motivo_autorizacion?: string | null
          obligatorio?: boolean
          observaciones?: string | null
          orden_logistica_id?: string | null
          orden_num?: number
          parametro?: string
          plantilla_id?: string | null
          producto_id?: string | null
          realizado_por?: string | null
          resultado_estado?: Database["public"]["Enums"]["analitica_estado"]
          unidad?: string | null
          updated_at?: string
          updated_by?: string | null
          valor?: number | null
          valor_texto?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analiticas_lote_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analiticas_lote_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "calendario_eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analiticas_lote_orden_logistica_id_fkey"
            columns: ["orden_logistica_id"]
            isOneToOne: false
            referencedRelation: "ordenes_logisticas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analiticas_lote_plantilla_id_fkey"
            columns: ["plantilla_id"]
            isOneToOne: false
            referencedRelation: "plantillas_analitica"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria: {
        Row: {
          accion: string
          bodega_id: string | null
          created_at: string
          id: number
          payload: Json | null
          registro_id: string | null
          tabla: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          bodega_id?: string | null
          created_at?: string
          id?: number
          payload?: Json | null
          registro_id?: string | null
          tabla: string
          user_id?: string | null
        }
        Update: {
          accion?: string
          bodega_id?: string | null
          created_at?: string
          id?: number
          payload?: Json | null
          registro_id?: string | null
          tabla?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      bodega_maps: {
        Row: {
          bodega_id: string
          created_at: string
          data: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          data?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bodega_id?: string
          created_at?: string
          data?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bodega_maps_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: true
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      bodegas: {
        Row: {
          created_at: string
          id: string
          nombre: string
          organization_id: string
          tolerancia_compartimentos_pct: number
          ubicacion: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nombre: string
          organization_id: string
          tolerancia_compartimentos_pct?: number
          ubicacion?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
          organization_id?: string
          tolerancia_compartimentos_pct?: number
          ubicacion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bodegas_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      calendario_evento_trabajadores: {
        Row: {
          bodega_id: string
          created_at: string
          evento_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          evento_id: string
          id?: string
          user_id: string
        }
        Update: {
          bodega_id?: string
          created_at?: string
          evento_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendario_evento_trabajadores_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_evento_trabajadores_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "calendario_eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      calendario_eventos: {
        Row: {
          bodega_id: string
          cliente_id: string | null
          contrato_compra_id: string | null
          contrato_venta_id: string | null
          created_at: string
          created_by: string | null
          datos: NonNullable<Json>
          deposito_destino: string | null
          deposito_origen: string | null
          descripcion: string | null
          estado: Database["public"]["Enums"]["calendario_estado"]
          fecha_fin: string
          fecha_inicio: string
          id: string
          observaciones: string | null
          prioridad: Database["public"]["Enums"]["calendario_prioridad"]
          proceso_codigo: string | null
          proceso_id: string | null
          proceso_version: string | null
          producto_id: string | null
          proveedor_id: string | null
          tipo: Database["public"]["Enums"]["calendario_tipo"]
          titulo: string
          trabajo_id: string | null
          updated_at: string
          zona_id: string | null
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          cliente_id?: string | null
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by?: string | null
          datos?: NonNullable<Json>
          deposito_destino?: string | null
          deposito_origen?: string | null
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["calendario_estado"]
          fecha_fin: string
          fecha_inicio: string
          id?: string
          observaciones?: string | null
          prioridad?: Database["public"]["Enums"]["calendario_prioridad"]
          proceso_codigo?: string | null
          proceso_id?: string | null
          proceso_version?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          tipo: Database["public"]["Enums"]["calendario_tipo"]
          titulo: string
          trabajo_id?: string | null
          updated_at?: string
          zona_id?: string | null
        }
        Update: {
          bodega_id?: string
          cliente_id?: string | null
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by?: string | null
          datos?: NonNullable<Json>
          deposito_destino?: string | null
          deposito_origen?: string | null
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["calendario_estado"]
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          observaciones?: string | null
          prioridad?: Database["public"]["Enums"]["calendario_prioridad"]
          proceso_codigo?: string | null
          proceso_id?: string | null
          proceso_version?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          tipo?: Database["public"]["Enums"]["calendario_tipo"]
          titulo?: string
          trabajo_id?: string | null
          updated_at?: string
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendario_eventos_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendario_eventos_proceso_id_fkey"
            columns: ["proceso_id"]
            isOneToOne: false
            referencedRelation: "procesos_documentales"
            referencedColumns: ["id"]
          },
        ]
      }
      centro_operaciones: {
        Row: {
          bodega_id: string
          configuracion: NonNullable<Json>
          created_at: string
          habilitada: boolean
          id: string
          operacion_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          configuracion?: NonNullable<Json>
          created_at?: string
          habilitada?: boolean
          id?: string
          operacion_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bodega_id?: string
          configuracion?: NonNullable<Json>
          created_at?: string
          habilitada?: boolean
          id?: string
          operacion_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "centro_operaciones_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "centro_operaciones_operacion_id_fkey"
            columns: ["operacion_id"]
            isOneToOne: false
            referencedRelation: "operaciones_catalogo"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          activo: boolean
          bodega_id: string
          cif_nif: string | null
          created_at: string
          created_by: string | null
          direccion: string | null
          email: string | null
          id: string
          nombre: string
          observaciones: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          cif_nif?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          nombre: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          cif_nif?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          nombre?: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clientes_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      consumos_producto: {
        Row: {
          anulado: boolean
          autorizado_en: string | null
          autorizado_por: string | null
          bodega_id: string
          cantidad: number
          contrato_compra_id: string | null
          contrato_venta_id: string | null
          created_at: string
          created_by: string
          deposito_id: string | null
          elaboracion_id: string | null
          fecha: string
          hora: string
          id: string
          incidencia_id: string | null
          lote_id: string
          motivo_anulacion: string | null
          motivo_autorizacion: string | null
          movimiento_id: string | null
          observaciones: string | null
          producto_id: string
          trabajador_id: string | null
          trabajo_id: string | null
          unidad: string
          uso_caducado_autorizado: boolean
        }
        ComputedFields: never
        Insert: {
          anulado?: boolean
          autorizado_en?: string | null
          autorizado_por?: string | null
          bodega_id: string
          cantidad: number
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by: string
          deposito_id?: string | null
          elaboracion_id?: string | null
          fecha?: string
          hora?: string
          id?: string
          incidencia_id?: string | null
          lote_id: string
          motivo_anulacion?: string | null
          motivo_autorizacion?: string | null
          movimiento_id?: string | null
          observaciones?: string | null
          producto_id: string
          trabajador_id?: string | null
          trabajo_id?: string | null
          unidad: string
          uso_caducado_autorizado?: boolean
        }
        Update: {
          anulado?: boolean
          autorizado_en?: string | null
          autorizado_por?: string | null
          bodega_id?: string
          cantidad?: number
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by?: string
          deposito_id?: string | null
          elaboracion_id?: string | null
          fecha?: string
          hora?: string
          id?: string
          incidencia_id?: string | null
          lote_id?: string
          motivo_anulacion?: string | null
          motivo_autorizacion?: string | null
          movimiento_id?: string | null
          observaciones?: string | null
          producto_id?: string
          trabajador_id?: string | null
          trabajo_id?: string | null
          unidad?: string
          uso_caducado_autorizado?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "consumos_producto_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumos_producto_elaboracion_id_fkey"
            columns: ["elaboracion_id"]
            isOneToOne: false
            referencedRelation: "elaboraciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumos_producto_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "producto_lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumos_producto_movimiento_id_fkey"
            columns: ["movimiento_id"]
            isOneToOne: false
            referencedRelation: "movimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumos_producto_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumos_producto_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
          {
            foreignKeyName: "consumos_producto_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_compra: {
        Row: {
          bodega_id: string
          campana: string | null
          created_at: string
          created_by: string | null
          estado: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato: string
          fecha_limite: string | null
          id: string
          litros_contratados: number
          litros_pendientes: number | null
          litros_retirados: number
          numero_contrato: string
          observaciones: string | null
          precio: number | null
          producto_id: string | null
          proveedor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          campana?: string | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato?: string
          fecha_limite?: string | null
          id?: string
          litros_contratados: number
          litros_pendientes?: never
          litros_retirados?: number
          numero_contrato: string
          observaciones?: string | null
          precio?: number | null
          producto_id?: string | null
          proveedor_id?: string | null
          updated_at?: string
        }
        Update: {
          bodega_id?: string
          campana?: string | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato?: string
          fecha_limite?: string | null
          id?: string
          litros_contratados?: number
          litros_pendientes?: never
          litros_retirados?: number
          numero_contrato?: string
          observaciones?: string | null
          precio?: number | null
          producto_id?: string | null
          proveedor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contratos_compra_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_compra_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_compra_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_venta: {
        Row: {
          bodega_id: string
          campana: string | null
          cliente_id: string | null
          created_at: string
          created_by: string | null
          estado: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato: string
          fecha_limite: string | null
          id: string
          litros_contratados: number
          litros_pendientes: number | null
          litros_servidos: number
          numero_contrato: string
          observaciones: string | null
          precio: number | null
          producto_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          campana?: string | null
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato?: string
          fecha_limite?: string | null
          id?: string
          litros_contratados: number
          litros_pendientes?: never
          litros_servidos?: number
          numero_contrato: string
          observaciones?: string | null
          precio?: number | null
          producto_id?: string | null
          updated_at?: string
        }
        Update: {
          bodega_id?: string
          campana?: string | null
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["contrato_estado"]
          fecha_contrato?: string
          fecha_limite?: string | null
          id?: string
          litros_contratados?: number
          litros_pendientes?: never
          litros_servidos?: number
          numero_contrato?: string
          observaciones?: string | null
          precio?: number | null
          producto_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contratos_venta_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_venta_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_venta_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
        ]
      }
      elaboracion_depositos: {
        Row: {
          deposito_codigo: string
          elaboracion_id: string
          id: string
          litros: number
          variedad: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          deposito_codigo: string
          elaboracion_id: string
          id?: string
          litros: number
          variedad?: string | null
          zona?: string | null
        }
        Update: {
          deposito_codigo?: string
          elaboracion_id?: string
          id?: string
          litros?: number
          variedad?: string | null
          zona?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "elaboracion_depositos_elaboracion_id_fkey"
            columns: ["elaboracion_id"]
            isOneToOne: false
            referencedRelation: "elaboraciones"
            referencedColumns: ["id"]
          },
        ]
      }
      elaboracion_productos: {
        Row: {
          cantidad: number
          elaboracion_id: string
          id: string
          lote: string
          observaciones: string | null
          producto_id: string
          unidad: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          elaboracion_id: string
          id?: string
          lote: string
          observaciones?: string | null
          producto_id: string
          unidad?: string
        }
        Update: {
          cantidad?: number
          elaboracion_id?: string
          id?: string
          lote?: string
          observaciones?: string | null
          producto_id?: string
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "elaboracion_productos_elaboracion_id_fkey"
            columns: ["elaboracion_id"]
            isOneToOne: false
            referencedRelation: "elaboraciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "elaboracion_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "elaboracion_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
        ]
      }
      elaboraciones: {
        Row: {
          bodega_id: string
          created_at: string
          created_by: string
          fecha: string
          id: string
          lote_embotellado: string | null
          nombre: string
          observaciones: string | null
          trabajo_id: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          created_by: string
          fecha?: string
          id?: string
          lote_embotellado?: string | null
          nombre: string
          observaciones?: string | null
          trabajo_id: string
        }
        Update: {
          bodega_id?: string
          created_at?: string
          created_by?: string
          fecha?: string
          id?: string
          lote_embotellado?: string | null
          nombre?: string
          observaciones?: string | null
          trabajo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "elaboraciones_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      familias_operativas: {
        Row: {
          activo: boolean
          bodega_id: string | null
          codigo: string
          color: string
          created_at: string
          created_by: string | null
          descripcion: string | null
          icono: string
          id: string
          nombre: string
          orden: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id?: string | null
          codigo: string
          color?: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          icono?: string
          id?: string
          nombre: string
          orden?: number
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string | null
          codigo?: string
          color?: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          icono?: string
          id?: string
          nombre?: string
          orden?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "familias_operativas_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      familias_recetas: {
        Row: {
          bodega_id: string
          color: string
          created_at: string
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          color?: string
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          bodega_id?: string
          color?: string
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      importaciones_almacen: {
        Row: {
          archivo: string | null
          bodega_id: string
          created_at: string
          detalle: NonNullable<Json>
          huella: string
          id: string
          modo: string
          motivo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archivo?: string | null
          bodega_id: string
          created_at?: string
          detalle: NonNullable<Json>
          huella: string
          id?: string
          modo: string
          motivo: string
          user_id: string
        }
        Update: {
          archivo?: string | null
          bodega_id?: string
          created_at?: string
          detalle?: NonNullable<Json>
          huella?: string
          id?: string
          modo?: string
          motivo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "importaciones_almacen_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      importaciones_existencias: {
        Row: {
          archivo: string | null
          bodega_id: string
          created_at: string
          depositos_modificados: number
          depositos_vaciados: number
          detalle: NonNullable<Json>
          filas_rechazadas: number
          filas_total: number
          id: string
          litros_entrada: number
          litros_salida: number
          movimientos_generados: number
          productos_creados: number
          productos_nuevos: NonNullable<Json>
          sin_cambios: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archivo?: string | null
          bodega_id: string
          created_at?: string
          depositos_modificados?: number
          depositos_vaciados?: number
          detalle?: NonNullable<Json>
          filas_rechazadas?: number
          filas_total?: number
          id?: string
          litros_entrada?: number
          litros_salida?: number
          movimientos_generados?: number
          productos_creados?: number
          productos_nuevos?: NonNullable<Json>
          sin_cambios?: number
          user_id: string
        }
        Update: {
          archivo?: string | null
          bodega_id?: string
          created_at?: string
          depositos_modificados?: number
          depositos_vaciados?: number
          detalle?: NonNullable<Json>
          filas_rechazadas?: number
          filas_total?: number
          id?: string
          litros_entrada?: number
          litros_salida?: number
          movimientos_generados?: number
          productos_creados?: number
          productos_nuevos?: NonNullable<Json>
          sin_cambios?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "importaciones_existencias_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      invitaciones_trabajadores: {
        Row: {
          activated_at: string | null
          bodega_id: string
          created_at: string
          email: string
          estado: string
          id: string
          invited_by: string
          role_id: string
          send_error: string | null
          sent_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          bodega_id: string
          created_at?: string
          email: string
          estado?: string
          id?: string
          invited_by: string
          role_id: string
          send_error?: string | null
          sent_at?: string | null
          user_id?: string | null
        }
        Update: {
          activated_at?: string | null
          bodega_id?: string
          created_at?: string
          email?: string
          estado?: string
          id?: string
          invited_by?: string
          role_id?: string
          send_error?: string | null
          sent_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitaciones_trabajadores_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitaciones_trabajadores_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_zonas: {
        Row: {
          membership_id: string
          zona_id: string
        }
        ComputedFields: never
        Insert: {
          membership_id: string
          zona_id: string
        }
        Update: {
          membership_id?: string
          zona_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_zonas_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          bodega_id: string
          created_at: string
          estado: Database["public"]["Enums"]["membership_estado"]
          id: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          estado?: Database["public"]["Enums"]["membership_estado"]
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          bodega_id?: string
          created_at?: string
          estado?: Database["public"]["Enums"]["membership_estado"]
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          bodega_id: string
          canal: Database["public"]["Enums"]["mensaje_canal"]
          canal_ref: string | null
          contenido: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          canal?: Database["public"]["Enums"]["mensaje_canal"]
          canal_ref?: string | null
          contenido: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          bodega_id?: string
          canal?: Database["public"]["Enums"]["mensaje_canal"]
          canal_ref?: string | null
          contenido?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      movimiento_lineas: {
        Row: {
          bodega_id: string
          created_at: string
          created_by: string
          deposito_id: string
          grado: number | null
          id: string
          litros: number
          movimiento_id: string
          observaciones: string | null
          producto_id: string | null
          rol: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          created_by?: string
          deposito_id: string
          grado?: number | null
          id?: string
          litros: number
          movimiento_id: string
          observaciones?: string | null
          producto_id?: string | null
          rol: string
        }
        Update: {
          bodega_id?: string
          created_at?: string
          created_by?: string
          deposito_id?: string
          grado?: number | null
          id?: string
          litros?: number
          movimiento_id?: string
          observaciones?: string | null
          producto_id?: string | null
          rol?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimiento_lineas_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimiento_lineas_movimiento_id_fkey"
            columns: ["movimiento_id"]
            isOneToOne: false
            referencedRelation: "movimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimiento_lineas_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos: {
        Row: {
          alcohol_absoluto: number | null
          anulado_en: string | null
          anulado_por: string | null
          bodega_id: string
          contrato_compra_id: string | null
          contrato_venta_id: string | null
          corregido_en: string | null
          corregido_por: string | null
          created_at: string
          created_by: string | null
          deposito_destino_id: string | null
          deposito_origen_id: string | null
          elaboracion_id: string | null
          estado_movimiento: Database["public"]["Enums"]["movimiento_estado"]
          fecha: string
          grado: number | null
          hora: string
          id: string
          import_batch_id: string | null
          incidencia_id: string | null
          litros: number
          lote_id: string | null
          motivo_anulacion: string | null
          motivo_correccion: string | null
          movimiento_original_id: string | null
          observaciones: string | null
          producto_id: string | null
          tipo: Database["public"]["Enums"]["movimiento_tipo"]
          trabajo_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alcohol_absoluto?: never
          anulado_en?: string | null
          anulado_por?: string | null
          bodega_id: string
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          corregido_en?: string | null
          corregido_por?: string | null
          created_at?: string
          created_by?: string | null
          deposito_destino_id?: string | null
          deposito_origen_id?: string | null
          elaboracion_id?: string | null
          estado_movimiento?: Database["public"]["Enums"]["movimiento_estado"]
          fecha?: string
          grado?: number | null
          hora?: string
          id?: string
          import_batch_id?: string | null
          incidencia_id?: string | null
          litros: number
          lote_id?: string | null
          motivo_anulacion?: string | null
          motivo_correccion?: string | null
          movimiento_original_id?: string | null
          observaciones?: string | null
          producto_id?: string | null
          tipo: Database["public"]["Enums"]["movimiento_tipo"]
          trabajo_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alcohol_absoluto?: never
          anulado_en?: string | null
          anulado_por?: string | null
          bodega_id?: string
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          corregido_en?: string | null
          corregido_por?: string | null
          created_at?: string
          created_by?: string | null
          deposito_destino_id?: string | null
          deposito_origen_id?: string | null
          elaboracion_id?: string | null
          estado_movimiento?: Database["public"]["Enums"]["movimiento_estado"]
          fecha?: string
          grado?: number | null
          hora?: string
          id?: string
          import_batch_id?: string | null
          incidencia_id?: string | null
          litros?: number
          lote_id?: string | null
          motivo_anulacion?: string | null
          motivo_correccion?: string | null
          movimiento_original_id?: string | null
          observaciones?: string | null
          producto_id?: string | null
          tipo?: Database["public"]["Enums"]["movimiento_tipo"]
          trabajo_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_contrato_compra_fkey"
            columns: ["contrato_compra_id"]
            isOneToOne: false
            referencedRelation: "contratos_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_contrato_venta_fkey"
            columns: ["contrato_venta_id"]
            isOneToOne: false
            referencedRelation: "contratos_venta"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_elaboracion_id_fkey"
            columns: ["elaboracion_id"]
            isOneToOne: false
            referencedRelation: "elaboraciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_movimiento_original_id_fkey"
            columns: ["movimiento_original_id"]
            isOneToOne: false
            referencedRelation: "movimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      notificaciones: {
        Row: {
          bodega_id: string
          created_at: string
          cuerpo: string | null
          dedupe_key: string
          id: string
          leida: boolean
          tipo: string
          titulo: string
          trabajo_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          cuerpo?: string | null
          dedupe_key: string
          id?: string
          leida?: boolean
          tipo: string
          titulo: string
          trabajo_id?: string | null
          user_id: string
        }
        Update: {
          bodega_id?: string
          created_at?: string
          cuerpo?: string | null
          dedupe_key?: string
          id?: string
          leida?: boolean
          tipo?: string
          titulo?: string
          trabajo_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notificaciones_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notificaciones_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      operaciones_catalogo: {
        Row: {
          activo: boolean
          admite_consumos: boolean
          admite_ejecucion_parcial: boolean
          admite_movimientos: boolean
          admite_productos_enologicos: boolean
          bodega_id: string | null
          codigo: string
          created_at: string
          created_by: string | null
          descripcion: string | null
          familia_id: string
          id: string
          nombre: string
          orden: number
          requiere_autorizacion: boolean
          requiere_deposito_destino: boolean
          requiere_deposito_origen: boolean
          requiere_laboratorio: boolean
          requiere_lote: boolean
          requiere_operarios: boolean
          requiere_producto: boolean
          tipo_formulario: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          admite_consumos?: boolean
          admite_ejecucion_parcial?: boolean
          admite_movimientos?: boolean
          admite_productos_enologicos?: boolean
          bodega_id?: string | null
          codigo: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          familia_id: string
          id?: string
          nombre: string
          orden?: number
          requiere_autorizacion?: boolean
          requiere_deposito_destino?: boolean
          requiere_deposito_origen?: boolean
          requiere_laboratorio?: boolean
          requiere_lote?: boolean
          requiere_operarios?: boolean
          requiere_producto?: boolean
          tipo_formulario?: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          admite_consumos?: boolean
          admite_ejecucion_parcial?: boolean
          admite_movimientos?: boolean
          admite_productos_enologicos?: boolean
          bodega_id?: string | null
          codigo?: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          familia_id?: string
          id?: string
          nombre?: string
          orden?: number
          requiere_autorizacion?: boolean
          requiere_deposito_destino?: boolean
          requiere_deposito_origen?: boolean
          requiere_laboratorio?: boolean
          requiere_lote?: boolean
          requiere_operarios?: boolean
          requiere_producto?: boolean
          tipo_formulario?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operaciones_catalogo_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operaciones_catalogo_familia_id_fkey"
            columns: ["familia_id"]
            isOneToOne: false
            referencedRelation: "familias_operativas"
            referencedColumns: ["id"]
          },
        ]
      }
      orden_compartimentos: {
        Row: {
          created_at: string
          deposito_id: string | null
          id: string
          litros_previstos: number | null
          litros_reales: number | null
          lote_id: string | null
          numero: number
          observaciones: string | null
          orden_id: string
          producto_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deposito_id?: string | null
          id?: string
          litros_previstos?: number | null
          litros_reales?: number | null
          lote_id?: string | null
          numero: number
          observaciones?: string | null
          orden_id: string
          producto_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deposito_id?: string | null
          id?: string
          litros_previstos?: number | null
          litros_reales?: number | null
          lote_id?: string | null
          numero?: number
          observaciones?: string | null
          orden_id?: string
          producto_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orden_compartimentos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "producto_lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orden_compartimentos_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes_logisticas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orden_compartimentos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orden_compartimentos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
        ]
      }
      ordenes_logisticas: {
        Row: {
          bodega_id: string
          calendario_evento_id: string | null
          campana: string | null
          categoria: string | null
          cerrada_at: string | null
          cliente_id: string | null
          comprobaciones: NonNullable<Json>
          conductor_documento: string | null
          conductor_nombre: string | null
          conductor_telefono: string | null
          confirmado_at: string | null
          confirmado_por: string | null
          contrato_compra_id: string | null
          contrato_venta_id: string | null
          created_at: string
          created_by: string
          declaracion_transportista: NonNullable<Json>
          deposito_destino_id: string | null
          deposito_origen_id: string | null
          empresa_transportista: string | null
          estado: Database["public"]["Enums"]["orden_logistica_estado"]
          fecha_fin_real: string | null
          fecha_inicio_real: string | null
          fecha_programada: string | null
          grado: number | null
          hora_programada: string | null
          id: string
          idempotency_key: string
          iniciado_at: string | null
          iniciado_por: string | null
          instrucciones: NonNullable<Json>
          lab_autorizado_at: string | null
          lab_autorizado_cargo: string | null
          lab_autorizado_por: string | null
          lab_estado: Database["public"]["Enums"]["orden_lab_estado"]
          lab_excepcion: Json | null
          lab_observaciones: string | null
          limpieza_epis: NonNullable<Json>
          litros_previstos: number | null
          litros_reales: number | null
          lote_id: string | null
          matricula: string | null
          motivo_cancelacion: string | null
          motivo_rechazo: string | null
          motivo_rectificacion: string | null
          movimiento_id: string | null
          numero_operacion: string | null
          numero_precinto: string | null
          observaciones: string | null
          orden_original_id: string | null
          pendiente_confirmacion_at: string | null
          precintos_adicionales: string | null
          prioridad: string
          proceso_codigo_snapshot: string | null
          proceso_documental_id: string | null
          proceso_nombre_snapshot: string | null
          proceso_version_snapshot: string | null
          producto_id: string | null
          proveedor_id: string | null
          rechazada_at: string | null
          rechazada_por: string | null
          rectificada_at: string | null
          rectificada_por: string | null
          remolque_matricula: string | null
          tipo: Database["public"]["Enums"]["orden_logistica_tipo"]
          trabajo_id: string | null
          transportista: string | null
          updated_at: string
          updated_by: string | null
          validation_snapshot: Json | null
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          calendario_evento_id?: string | null
          campana?: string | null
          categoria?: string | null
          cerrada_at?: string | null
          cliente_id?: string | null
          comprobaciones?: NonNullable<Json>
          conductor_documento?: string | null
          conductor_nombre?: string | null
          conductor_telefono?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by: string
          declaracion_transportista?: NonNullable<Json>
          deposito_destino_id?: string | null
          deposito_origen_id?: string | null
          empresa_transportista?: string | null
          estado?: Database["public"]["Enums"]["orden_logistica_estado"]
          fecha_fin_real?: string | null
          fecha_inicio_real?: string | null
          fecha_programada?: string | null
          grado?: number | null
          hora_programada?: string | null
          id?: string
          idempotency_key?: string
          iniciado_at?: string | null
          iniciado_por?: string | null
          instrucciones?: NonNullable<Json>
          lab_autorizado_at?: string | null
          lab_autorizado_cargo?: string | null
          lab_autorizado_por?: string | null
          lab_estado?: Database["public"]["Enums"]["orden_lab_estado"]
          lab_excepcion?: Json | null
          lab_observaciones?: string | null
          limpieza_epis?: NonNullable<Json>
          litros_previstos?: number | null
          litros_reales?: number | null
          lote_id?: string | null
          matricula?: string | null
          motivo_cancelacion?: string | null
          motivo_rechazo?: string | null
          motivo_rectificacion?: string | null
          movimiento_id?: string | null
          numero_operacion?: string | null
          numero_precinto?: string | null
          observaciones?: string | null
          orden_original_id?: string | null
          pendiente_confirmacion_at?: string | null
          precintos_adicionales?: string | null
          prioridad?: string
          proceso_codigo_snapshot?: string | null
          proceso_documental_id?: string | null
          proceso_nombre_snapshot?: string | null
          proceso_version_snapshot?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          rechazada_at?: string | null
          rechazada_por?: string | null
          rectificada_at?: string | null
          rectificada_por?: string | null
          remolque_matricula?: string | null
          tipo: Database["public"]["Enums"]["orden_logistica_tipo"]
          trabajo_id?: string | null
          transportista?: string | null
          updated_at?: string
          updated_by?: string | null
          validation_snapshot?: Json | null
        }
        Update: {
          bodega_id?: string
          calendario_evento_id?: string | null
          campana?: string | null
          categoria?: string | null
          cerrada_at?: string | null
          cliente_id?: string | null
          comprobaciones?: NonNullable<Json>
          conductor_documento?: string | null
          conductor_nombre?: string | null
          conductor_telefono?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          contrato_compra_id?: string | null
          contrato_venta_id?: string | null
          created_at?: string
          created_by?: string
          declaracion_transportista?: NonNullable<Json>
          deposito_destino_id?: string | null
          deposito_origen_id?: string | null
          empresa_transportista?: string | null
          estado?: Database["public"]["Enums"]["orden_logistica_estado"]
          fecha_fin_real?: string | null
          fecha_inicio_real?: string | null
          fecha_programada?: string | null
          grado?: number | null
          hora_programada?: string | null
          id?: string
          idempotency_key?: string
          iniciado_at?: string | null
          iniciado_por?: string | null
          instrucciones?: NonNullable<Json>
          lab_autorizado_at?: string | null
          lab_autorizado_cargo?: string | null
          lab_autorizado_por?: string | null
          lab_estado?: Database["public"]["Enums"]["orden_lab_estado"]
          lab_excepcion?: Json | null
          lab_observaciones?: string | null
          limpieza_epis?: NonNullable<Json>
          litros_previstos?: number | null
          litros_reales?: number | null
          lote_id?: string | null
          matricula?: string | null
          motivo_cancelacion?: string | null
          motivo_rechazo?: string | null
          motivo_rectificacion?: string | null
          movimiento_id?: string | null
          numero_operacion?: string | null
          numero_precinto?: string | null
          observaciones?: string | null
          orden_original_id?: string | null
          pendiente_confirmacion_at?: string | null
          precintos_adicionales?: string | null
          prioridad?: string
          proceso_codigo_snapshot?: string | null
          proceso_documental_id?: string | null
          proceso_nombre_snapshot?: string | null
          proceso_version_snapshot?: string | null
          producto_id?: string | null
          proveedor_id?: string | null
          rechazada_at?: string | null
          rechazada_por?: string | null
          rectificada_at?: string | null
          rectificada_por?: string | null
          remolque_matricula?: string | null
          tipo?: Database["public"]["Enums"]["orden_logistica_tipo"]
          trabajo_id?: string | null
          transportista?: string | null
          updated_at?: string
          updated_by?: string | null
          validation_snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ordenes_logisticas_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_calendario_evento_id_fkey"
            columns: ["calendario_evento_id"]
            isOneToOne: false
            referencedRelation: "calendario_eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_contrato_compra_id_fkey"
            columns: ["contrato_compra_id"]
            isOneToOne: false
            referencedRelation: "contratos_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_contrato_venta_id_fkey"
            columns: ["contrato_venta_id"]
            isOneToOne: false
            referencedRelation: "contratos_venta"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "producto_lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_movimiento_id_fkey"
            columns: ["movimiento_id"]
            isOneToOne: false
            referencedRelation: "movimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_orden_original_id_fkey"
            columns: ["orden_original_id"]
            isOneToOne: false
            referencedRelation: "ordenes_logisticas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_proceso_documental_id_fkey"
            columns: ["proceso_documental_id"]
            isOneToOne: false
            referencedRelation: "procesos_documentales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_logisticas_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      perfiles_auditoria: {
        Row: {
          bodega_id: string
          campos_visibles: NonNullable<Json>
          created_at: string
          created_by: string
          descripcion: string | null
          es_predeterminado: boolean
          filtros: NonNullable<Json>
          id: string
          nombre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          campos_visibles?: NonNullable<Json>
          created_at?: string
          created_by?: string
          descripcion?: string | null
          es_predeterminado?: boolean
          filtros?: NonNullable<Json>
          id?: string
          nombre: string
          updated_at?: string
        }
        Update: {
          bodega_id?: string
          campos_visibles?: NonNullable<Json>
          created_at?: string
          created_by?: string
          descripcion?: string | null
          es_predeterminado?: boolean
          filtros?: NonNullable<Json>
          id?: string
          nombre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_auditoria_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          categoria: string
          descripcion: string | null
          key: string
          label: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          descripcion?: string | null
          key: string
          label: string
        }
        Update: {
          categoria?: string
          descripcion?: string | null
          key?: string
          label?: string
        }
        Relationships: []
      }
      plantilla_analitica_parametros: {
        Row: {
          created_at: string
          id: string
          maximo: number | null
          metodo: string | null
          minimo: number | null
          obligatorio: boolean
          orden: number
          parametro: string
          plantilla_id: string
          unidad: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          maximo?: number | null
          metodo?: string | null
          minimo?: number | null
          obligatorio?: boolean
          orden?: number
          parametro: string
          plantilla_id: string
          unidad?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          maximo?: number | null
          metodo?: string | null
          minimo?: number | null
          obligatorio?: boolean
          orden?: number
          parametro?: string
          plantilla_id?: string
          unidad?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plantilla_analitica_parametros_plantilla_id_fkey"
            columns: ["plantilla_id"]
            isOneToOne: false
            referencedRelation: "plantillas_analitica"
            referencedColumns: ["id"]
          },
        ]
      }
      plantillas_analitica: {
        Row: {
          activo: boolean
          bodega_id: string
          categoria_producto: string | null
          created_at: string
          created_by: string | null
          descripcion: string | null
          es_default: boolean
          id: string
          nombre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          categoria_producto?: string | null
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          es_default?: boolean
          id?: string
          nombre: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          categoria_producto?: string | null
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          es_default?: boolean
          id?: string
          nombre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plantillas_analitica_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      preparaciones: {
        Row: {
          bodega_id: string
          created_at: string
          created_by: string | null
          descripcion: string | null
          id: string
          nombre: string
          notas: string | null
          productos: NonNullable<Json>
          updated_at: string
          vinos: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          id?: string
          nombre: string
          notas?: string | null
          productos?: NonNullable<Json>
          updated_at?: string
          vinos?: NonNullable<Json>
        }
        Update: {
          bodega_id?: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          productos?: NonNullable<Json>
          updated_at?: string
          vinos?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "preparaciones_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      procesos_documentales: {
        Row: {
          activo: boolean
          bodega_id: string
          categoria_producto: string | null
          codigo: string
          created_at: string
          created_by: string | null
          descripcion: string | null
          es_default: boolean
          fecha_vigencia: string | null
          id: string
          nombre: string
          producto_id: string | null
          tipo: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          categoria_producto?: string | null
          codigo: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          es_default?: boolean
          fecha_vigencia?: string | null
          id?: string
          nombre: string
          producto_id?: string | null
          tipo: string
          updated_at?: string
          version?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          categoria_producto?: string | null
          codigo?: string
          created_at?: string
          created_by?: string | null
          descripcion?: string | null
          es_default?: boolean
          fecha_vigencia?: string | null
          id?: string
          nombre?: string
          producto_id?: string | null
          tipo?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "procesos_documentales_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procesos_documentales_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "procesos_documentales_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
        ]
      }
      producto_lotes: {
        Row: {
          bodega_id: string
          cantidad_disponible: number
          cantidad_inicial: number
          coste_unitario: number | null
          created_at: string
          created_by: string | null
          estado: Database["public"]["Enums"]["lote_estado"]
          fecha_caducidad: string | null
          fecha_recepcion: string | null
          id: string
          motivo_bloqueo: string | null
          numero_lote: string
          observaciones: string | null
          producto_id: string
          proveedor: string | null
          ubicacion: string | null
          unidad: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bodega_id: string
          cantidad_disponible: number
          cantidad_inicial: number
          coste_unitario?: number | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["lote_estado"]
          fecha_caducidad?: string | null
          fecha_recepcion?: string | null
          id?: string
          motivo_bloqueo?: string | null
          numero_lote: string
          observaciones?: string | null
          producto_id: string
          proveedor?: string | null
          ubicacion?: string | null
          unidad?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bodega_id?: string
          cantidad_disponible?: number
          cantidad_inicial?: number
          coste_unitario?: number | null
          created_at?: string
          created_by?: string | null
          estado?: Database["public"]["Enums"]["lote_estado"]
          fecha_caducidad?: string | null
          fecha_recepcion?: string | null
          id?: string
          motivo_bloqueo?: string | null
          numero_lote?: string
          observaciones?: string | null
          producto_id?: string
          proveedor?: string | null
          ubicacion?: string | null
          unidad?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "producto_lotes_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_lotes_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_lotes_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
        ]
      }
      productos: {
        Row: {
          activo: boolean
          bodega_id: string
          categoria: Database["public"]["Enums"]["producto_categoria"] | null
          created_at: string
          created_by: string
          fabricante: string | null
          fecha_caducidad: string | null
          ficha_seguridad_url: string | null
          ficha_tecnica_url: string | null
          id: string
          lote: string | null
          nombre: string
          observaciones: string | null
          proveedor: string | null
          referencia: string | null
          stock_critico: number | null
          stock_minimo: number | null
          tipo: Database["public"]["Enums"]["producto_tipo"]
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          categoria?: Database["public"]["Enums"]["producto_categoria"] | null
          created_at?: string
          created_by: string
          fabricante?: string | null
          fecha_caducidad?: string | null
          ficha_seguridad_url?: string | null
          ficha_tecnica_url?: string | null
          id?: string
          lote?: string | null
          nombre: string
          observaciones?: string | null
          proveedor?: string | null
          referencia?: string | null
          stock_critico?: number | null
          stock_minimo?: number | null
          tipo?: Database["public"]["Enums"]["producto_tipo"]
          unidad?: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          categoria?: Database["public"]["Enums"]["producto_categoria"] | null
          created_at?: string
          created_by?: string
          fabricante?: string | null
          fecha_caducidad?: string | null
          ficha_seguridad_url?: string | null
          ficha_tecnica_url?: string | null
          id?: string
          lote?: string | null
          nombre?: string
          observaciones?: string | null
          proveedor?: string | null
          referencia?: string | null
          stock_critico?: number | null
          stock_minimo?: number | null
          tipo?: Database["public"]["Enums"]["producto_tipo"]
          unidad?: string
          updated_at?: string
        }
        Relationships: []
      }
      productos_comerciales: {
        Row: {
          activo: boolean
          bodega_id: string
          campaña: string | null
          codigo: string
          color: string | null
          created_at: string
          created_by: string | null
          grado_referencia: number | null
          id: string
          nombre: string
          origen_creacion: string | null
          tipo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          campaña?: string | null
          codigo: string
          color?: string | null
          created_at?: string
          created_by?: string | null
          grado_referencia?: number | null
          id?: string
          nombre: string
          origen_creacion?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          campaña?: string | null
          codigo?: string
          color?: string | null
          created_at?: string
          created_by?: string | null
          grado_referencia?: number | null
          id?: string
          nombre?: string
          origen_creacion?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "productos_comerciales_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          nombre: string | null
          telefono: string | null
          ultima_conexion: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          nombre?: string | null
          telefono?: string | null
          ultima_conexion?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          nombre?: string | null
          telefono?: string | null
          ultima_conexion?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      proveedores: {
        Row: {
          activo: boolean
          bodega_id: string
          cif_nif: string | null
          created_at: string
          created_by: string | null
          direccion: string | null
          email: string | null
          id: string
          nombre: string
          observaciones: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id: string
          cif_nif?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          nombre: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string
          cif_nif?: string | null
          created_at?: string
          created_by?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          nombre?: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proveedores_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      receta_depositos: {
        Row: {
          deposito_codigo: string
          id: string
          litros: number | null
          observaciones: string | null
          orden: number
          receta_id: string
          variedad: string | null
          zona_id: string | null
        }
        ComputedFields: never
        Insert: {
          deposito_codigo: string
          id?: string
          litros?: number | null
          observaciones?: string | null
          orden?: number
          receta_id: string
          variedad?: string | null
          zona_id?: string | null
        }
        Update: {
          deposito_codigo?: string
          id?: string
          litros?: number | null
          observaciones?: string | null
          orden?: number
          receta_id?: string
          variedad?: string | null
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receta_depositos_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "recetas"
            referencedColumns: ["id"]
          },
        ]
      }
      receta_pasos: {
        Row: {
          id: string
          orden: number
          receta_id: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          orden?: number
          receta_id: string
          texto: string
        }
        Update: {
          id?: string
          orden?: number
          receta_id?: string
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "receta_pasos_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "recetas"
            referencedColumns: ["id"]
          },
        ]
      }
      receta_productos: {
        Row: {
          dosis: number | null
          id: string
          lote: string
          observaciones: string | null
          orden: number
          producto_id: string
          receta_id: string
          unidad: string
        }
        ComputedFields: never
        Insert: {
          dosis?: number | null
          id?: string
          lote: string
          observaciones?: string | null
          orden?: number
          producto_id: string
          receta_id: string
          unidad?: string
        }
        Update: {
          dosis?: number | null
          id?: string
          lote?: string
          observaciones?: string | null
          orden?: number
          producto_id?: string
          receta_id?: string
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "receta_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receta_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "stock_por_producto"
            referencedColumns: ["producto_id"]
          },
          {
            foreignKeyName: "receta_productos_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "recetas"
            referencedColumns: ["id"]
          },
        ]
      }
      recetas: {
        Row: {
          activa: boolean
          bodega_id: string
          created_at: string
          created_by: string
          descripcion: string | null
          familia_id: string | null
          favorita: boolean
          id: string
          nombre: string
          observaciones: string | null
          parent_id: string | null
          tipo: string | null
          ultimo_uso_at: string | null
          updated_at: string
          uso_count: number
          version: number
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          bodega_id: string
          created_at?: string
          created_by: string
          descripcion?: string | null
          familia_id?: string | null
          favorita?: boolean
          id?: string
          nombre: string
          observaciones?: string | null
          parent_id?: string | null
          tipo?: string | null
          ultimo_uso_at?: string | null
          updated_at?: string
          uso_count?: number
          version?: number
        }
        Update: {
          activa?: boolean
          bodega_id?: string
          created_at?: string
          created_by?: string
          descripcion?: string | null
          familia_id?: string | null
          favorita?: boolean
          id?: string
          nombre?: string
          observaciones?: string | null
          parent_id?: string | null
          tipo?: string | null
          ultimo_uso_at?: string | null
          updated_at?: string
          uso_count?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "recetas_familia_id_fkey"
            columns: ["familia_id"]
            isOneToOne: false
            referencedRelation: "familias_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recetas_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "recetas"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_key: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          permission_key: string
          role_id: string
        }
        Update: {
          permission_key?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          activo: boolean
          bodega_id: string | null
          color: string
          created_at: string
          descripcion: string | null
          icono: string
          id: string
          is_system: boolean
          key: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          bodega_id?: string | null
          color?: string
          created_at?: string
          descripcion?: string | null
          icono?: string
          id?: string
          is_system?: boolean
          key: string
          nombre: string
        }
        Update: {
          activo?: boolean
          bodega_id?: string | null
          color?: string
          created_at?: string
          descripcion?: string | null
          icono?: string
          id?: string
          is_system?: boolean
          key?: string
          nombre?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajo_asignados: {
        Row: {
          rol: string
          trabajo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          rol?: string
          trabajo_id: string
          user_id: string
        }
        Update: {
          rol?: string
          trabajo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trabajo_asignados_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajo_eventos: {
        Row: {
          contenido: string | null
          created_at: string
          id: string
          meta: NonNullable<Json>
          tipo: string
          trabajo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contenido?: string | null
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          tipo: string
          trabajo_id: string
          user_id: string
        }
        Update: {
          contenido?: string | null
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          tipo?: string
          trabajo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trabajo_eventos_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajo_trabajadores: {
        Row: {
          activa: boolean
          bodega_id: string
          confirmado_por_trabajador: boolean
          created_at: string
          created_by: string | null
          es_responsable: boolean
          estado_participacion: Database["public"]["Enums"]["participacion_estado"]
          fecha_confirmacion: string | null
          hora_fin: string | null
          hora_inicio: string | null
          id: string
          motivo_rechazo: string | null
          motivo_retiro: string | null
          movimiento_id: string | null
          observaciones: string | null
          proceso_id: string | null
          respondido_at: string | null
          retirado_at: string | null
          retirado_por: string | null
          rol_en_trabajo: string | null
          trabajador_id: string
          trabajo_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          bodega_id: string
          confirmado_por_trabajador?: boolean
          created_at?: string
          created_by?: string | null
          es_responsable?: boolean
          estado_participacion?: Database["public"]["Enums"]["participacion_estado"]
          fecha_confirmacion?: string | null
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          motivo_rechazo?: string | null
          motivo_retiro?: string | null
          movimiento_id?: string | null
          observaciones?: string | null
          proceso_id?: string | null
          respondido_at?: string | null
          retirado_at?: string | null
          retirado_por?: string | null
          rol_en_trabajo?: string | null
          trabajador_id: string
          trabajo_id: string
          updated_at?: string
        }
        Update: {
          activa?: boolean
          bodega_id?: string
          confirmado_por_trabajador?: boolean
          created_at?: string
          created_by?: string | null
          es_responsable?: boolean
          estado_participacion?: Database["public"]["Enums"]["participacion_estado"]
          fecha_confirmacion?: string | null
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          motivo_rechazo?: string | null
          motivo_retiro?: string | null
          movimiento_id?: string | null
          observaciones?: string | null
          proceso_id?: string | null
          respondido_at?: string | null
          retirado_at?: string | null
          retirado_por?: string | null
          rol_en_trabajo?: string | null
          trabajador_id?: string
          trabajo_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trabajo_trabajadores_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trabajo_trabajadores_movimiento_id_fkey"
            columns: ["movimiento_id"]
            isOneToOne: false
            referencedRelation: "movimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trabajo_trabajadores_trabajo_id_fkey"
            columns: ["trabajo_id"]
            isOneToOne: false
            referencedRelation: "trabajos"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajos: {
        Row: {
          asignado_a: string | null
          bodega_id: string
          completed_at: string | null
          created_at: string
          created_by: string
          datos: NonNullable<Json>
          deposito_destino: string | null
          deposito_origen: string | null
          descripcion: string | null
          estado: Database["public"]["Enums"]["trabajo_estado"]
          id: string
          instrucciones: string | null
          operacion_catalogo_id: string | null
          prioridad: Database["public"]["Enums"]["trabajo_prioridad"]
          scheduled_at: string | null
          started_at: string | null
          tipo: Database["public"]["Enums"]["trabajo_tipo"]
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asignado_a?: string | null
          bodega_id: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          datos?: NonNullable<Json>
          deposito_destino?: string | null
          deposito_origen?: string | null
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["trabajo_estado"]
          id?: string
          instrucciones?: string | null
          operacion_catalogo_id?: string | null
          prioridad?: Database["public"]["Enums"]["trabajo_prioridad"]
          scheduled_at?: string | null
          started_at?: string | null
          tipo: Database["public"]["Enums"]["trabajo_tipo"]
          titulo: string
          updated_at?: string
        }
        Update: {
          asignado_a?: string | null
          bodega_id?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          datos?: NonNullable<Json>
          deposito_destino?: string | null
          deposito_origen?: string | null
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["trabajo_estado"]
          id?: string
          instrucciones?: string | null
          operacion_catalogo_id?: string | null
          prioridad?: Database["public"]["Enums"]["trabajo_prioridad"]
          scheduled_at?: string | null
          started_at?: string | null
          tipo?: Database["public"]["Enums"]["trabajo_tipo"]
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trabajos_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trabajos_operacion_catalogo_id_fkey"
            columns: ["operacion_catalogo_id"]
            isOneToOne: false
            referencedRelation: "operaciones_catalogo"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      existencias_actuales: {
        Row: {
          alcohol_absoluto: number | null
          bodega_id: string | null
          deposito_id: string | null
          grado_medio: number | null
          litros: number | null
          producto_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      existencias_por_producto: {
        Row: {
          alcohol_absoluto: number | null
          bodega_id: string | null
          grado_medio: number | null
          litros: number | null
          producto_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      stock_por_producto: {
        Row: {
          bodega_id: string | null
          categoria: Database["public"]["Enums"]["producto_categoria"] | null
          lotes_activos: number | null
          lotes_caducados: number | null
          nombre: string | null
          producto_id: string | null
          proxima_caducidad: string | null
          stock_critico: number | null
          stock_disponible: number | null
          stock_minimo: number | null
          unidad: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_contratos_compra_pendientes: {
        Row: {
          bodega_id: string | null
          campana: string | null
          litros_pendientes: number | null
          n_contratos: number | null
          producto_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contratos_compra_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_compra_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
        ]
      }
      v_contratos_venta_pendientes: {
        Row: {
          bodega_id: string | null
          campana: string | null
          litros_pendientes: number | null
          n_contratos: number | null
          producto_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contratos_venta_bodega_id_fkey"
            columns: ["bodega_id"]
            isOneToOne: false
            referencedRelation: "bodegas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_venta_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos_comerciales"
            referencedColumns: ["id"]
          },
        ]
      }
      v_posicion_comercial: {
        Row: {
          alcohol_absoluto: number | null
          bodega_id: string | null
          campana: string | null
          codigo: string | null
          color: string | null
          compras_pendientes: number | null
          disponible_comercial: number | null
          grado_referencia: number | null
          litros_existencia: number | null
          producto_id: string | null
          producto_nombre: string | null
          tipo: string | null
          ventas_pendientes: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _notificar: {
        Args: {
          _bodega: string
          _cuerpo: string
          _key: string
          _tipo: string
          _titulo: string
          _trabajo: string
          _user: string
        }
        Returns: undefined
      }
      activar_invitaciones_trabajador: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      actualizar_programacion_trabajo: {
        Args: {
          _instrucciones: string
          _motivo: string
          _prioridad: string
          _scheduled_at: string
          _trabajo: string
        }
        Returns: undefined
      }
      can_rectify_movimientos: { Args: { _bodega: string }; Returns: boolean }
      confirmar_orden_logistica: {
        Args: { _idempotency_key?: string; _orden_id: string }
        Returns: Json
      }
      current_user_bodegas: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      has_permission: {
        Args: { _bodega: string; _perm: string }
        Returns: boolean
      }
      has_permission_any: { Args: { _perm: string }; Returns: boolean }
      importar_almacen: {
        Args: {
          _archivo?: string
          _bodega: string
          _confirmar?: boolean
          _filas: Json
          _huella?: string
          _modo: string
          _motivo?: string
        }
        Returns: Json
      }
      is_bodega_admin: { Args: { _bodega: string }; Returns: boolean }
      marcar_lotes_caducados: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      recalcular_contrato_compra: { Args: { _id: string }; Returns: undefined }
      recalcular_contrato_venta: { Args: { _id: string }; Returns: undefined }
      rectificar_orden_logistica: {
        Args: {
          _cambios?: Json
          _modo: string
          _motivo: string
          _orden_id: string
        }
        Returns: Json
      }
      registrar_invitacion_trabajador: {
        Args: { _bodega: string; _email: string; _rol: string; _user?: string }
        Returns: string
      }
      user_bodegas: { Args: { _user: string }; Returns: string[] }
    }
    Enums: {
      analitica_estado: "conforme" | "no_conforme" | "pendiente"
      calendario_estado:
        | "programado"
        | "en_proceso"
        | "completado"
        | "cancelado"
        | "retrasado"
      calendario_prioridad: "baja" | "normal" | "alta" | "critica"
      calendario_tipo:
        | "carga"
        | "descarga"
        | "trabajo"
        | "limpieza"
        | "trasiego"
        | "mezcla"
        | "embotellado"
        | "expedicion"
        | "mantenimiento"
        | "incidencia"
        | "recordatorio"
        | "auditoria"
        | "analisis"
      contrato_estado: "pendiente" | "parcial" | "completado" | "cancelado"
      lote_estado: "disponible" | "agotado" | "caducado" | "bloqueado"
      membership_estado: "activo" | "inactivo" | "suspendido" | "rechazado"
      mensaje_canal: "general" | "deposito" | "trabajo"
      movimiento_estado: "activo" | "corregido" | "anulado"
      movimiento_tipo:
        | "entrada"
        | "salida"
        | "trasiego"
        | "mezcla"
        | "embotellado"
        | "correccion"
        | "ajuste"
      orden_lab_estado: "pendiente" | "autorizado" | "rechazado"
      orden_logistica_estado:
        | "borrador"
        | "programada"
        | "pendiente_laboratorio"
        | "autorizada"
        | "en_proceso"
        | "completada"
        | "cancelada"
        | "pendiente_confirmacion"
        | "cerrada"
        | "rechazada"
        | "rectificada"
      orden_logistica_tipo: "carga" | "descarga"
      participacion_estado:
        | "asignado"
        | "en_proceso"
        | "finalizado"
        | "ausente"
        | "rechazado"
        | "aceptado"
        | "retirado"
      producto_categoria:
        | "levaduras"
        | "nutrientes"
        | "clarificantes"
        | "estabilizantes"
        | "enzimas"
        | "limpieza"
        | "laboratorio"
        | "aditivos"
        | "consumibles"
        | "otro"
      producto_tipo: "enologico" | "limpieza" | "otro"
      trabajo_estado: "pendiente" | "en_curso" | "completado" | "cancelado"
      trabajo_prioridad: "baja" | "normal" | "alta" | "urgente"
      trabajo_tipo:
        | "trasiego"
        | "vendimia"
        | "producto"
        | "limpieza"
        | "embotellado"
        | "incidencia"
        | "observacion"
        | "carga"
        | "descarga"
        | "operacion"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      analitica_estado: ["conforme", "no_conforme", "pendiente"],
      calendario_estado: [
        "programado",
        "en_proceso",
        "completado",
        "cancelado",
        "retrasado",
      ],
      calendario_prioridad: ["baja", "normal", "alta", "critica"],
      calendario_tipo: [
        "carga",
        "descarga",
        "trabajo",
        "limpieza",
        "trasiego",
        "mezcla",
        "embotellado",
        "expedicion",
        "mantenimiento",
        "incidencia",
        "recordatorio",
        "auditoria",
        "analisis",
      ],
      contrato_estado: ["pendiente", "parcial", "completado", "cancelado"],
      lote_estado: ["disponible", "agotado", "caducado", "bloqueado"],
      membership_estado: ["activo", "inactivo", "suspendido", "rechazado"],
      mensaje_canal: ["general", "deposito", "trabajo"],
      movimiento_estado: ["activo", "corregido", "anulado"],
      movimiento_tipo: [
        "entrada",
        "salida",
        "trasiego",
        "mezcla",
        "embotellado",
        "correccion",
        "ajuste",
      ],
      orden_lab_estado: ["pendiente", "autorizado", "rechazado"],
      orden_logistica_estado: [
        "borrador",
        "programada",
        "pendiente_laboratorio",
        "autorizada",
        "en_proceso",
        "completada",
        "cancelada",
        "pendiente_confirmacion",
        "cerrada",
        "rechazada",
        "rectificada",
      ],
      orden_logistica_tipo: ["carga", "descarga"],
      participacion_estado: [
        "asignado",
        "en_proceso",
        "finalizado",
        "ausente",
        "rechazado",
        "aceptado",
        "retirado",
      ],
      producto_categoria: [
        "levaduras",
        "nutrientes",
        "clarificantes",
        "estabilizantes",
        "enzimas",
        "limpieza",
        "laboratorio",
        "aditivos",
        "consumibles",
        "otro",
      ],
      producto_tipo: ["enologico", "limpieza", "otro"],
      trabajo_estado: ["pendiente", "en_curso", "completado", "cancelado"],
      trabajo_prioridad: ["baja", "normal", "alta", "urgente"],
      trabajo_tipo: [
        "trasiego",
        "vendimia",
        "producto",
        "limpieza",
        "embotellado",
        "incidencia",
        "observacion",
        "carga",
        "descarga",
        "operacion",
      ],
    },
  },
} as const
