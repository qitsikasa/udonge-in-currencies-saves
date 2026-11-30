# database/ — Núcleo relacional (Fase 1)

PostgreSQL 15+ / Supabase. Archivos previstos:

| Archivo | Contenido |
|---|---|
| `01_schema_8_tablas.sql` | 8 tablas normalizadas, PK/FK, `CHECK`, índices en FKs y fechas |
| `02_transaccion_financiera.sql` | RPC `registrar_movimiento_ahorro` con `SELECT … FOR UPDATE`, `RAISE EXCEPTION` y actualización atómica |
| `03_vistas_reportes.sql` | `vw_reporte_consolidado_saldos`, `vw_reporte_progreso_eventos`, `vw_reporte_actividad_categorias` |
| `04_seed_datos_prueba.sql` | 2 usuarios, 1 grupo, 3 cuentas, categorías, 2 eventos y movimientos iniciales |
| `ENTREGA_FINAL_EXAMEN.sql` | Consolidado limpio de 01 + 02 + 03 (entregable 3 de la asignatura) |

## Tablas obligatorias

`usuarios`, `grupos_ahorro`, `miembros_grupo`, `cuentas_ahorro`, `categorias_financieras`, `eventos_y_metas`, **`movimientos_dinero`** (tabla financiera principal), `recordatorios_y_notas`.

## Reglas críticas

- `cuentas_ahorro`: `PERSONAL` → `id_usuario` NOT NULL y `id_grupo` NULL; `COMPARTIDA` → `id_grupo` NOT NULL y `id_usuario` NULL; `saldo_actual >= 0`.
- `registrar_movimiento_ahorro`: monto > 0, tipo ∈ (`APORTE`, `RETIRO`), bloqueo de fila y rollback atómico si el saldo es insuficiente.
- Las 3 vistas usan `JOIN`/`GROUP BY` sin duplicar sumas.

> EXTENSION_HOOK (Fase 1): cualquier mejora adicional sobre el SQL debe añadirse al final de cada archivo, sin alterar el núcleo ya probado.
