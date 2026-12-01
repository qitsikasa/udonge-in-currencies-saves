# database/ — Núcleo relacional (Fase 1)

PostgreSQL 15+ / Supabase. Archivos previstos:

| Archivo | Contenido |
|---|---|
| `01_schema_8_tablas.sql` | 8 tablas normalizadas, PK/FK, `CHECK`, índices en FKs y fechas |
| `02_transaccion_financiera.sql` | RPC `registrar_movimiento_ahorro` con `SELECT … FOR UPDATE`, `RAISE EXCEPTION` y actualización atómica |
| `03_vistas_reportes.sql` | `vw_reporte_consolidado_saldos`, `vw_reporte_progreso_eventos`, `vw_reporte_actividad_categorias` |
| `04_seed_datos_prueba.sql` | 2 usuarios, 1 grupo, 3 cuentas, categorías, 2 eventos y movimientos iniciales |
| `ENTREGA_FINAL_EXAMEN.sql` | Consolidado limpio de 01 + 02 + 03 (entregable 3 de la asignatura) |

## Estructura de carpetas

```text
database/
├── README.md
├── ENTREGA_FINAL_EXAMEN.sql          # consolidado de schema + transacción + vistas
├── schema/
│   └── 01_schema_8_tablas.sql
├── transactions/
│   └── 02_transaccion_financiera.sql
├── reports/
│   └── 03_vistas_reportes.sql
├── seeds/
│   └── 04_seed_datos_prueba.sql
└── security/
    ├── 05_seguridad_rls.sql
    └── 06_auth_produccion.sql
```

## Orden de ejecución en el SQL Editor de Supabase

```text
schema/01_schema_8_tablas.sql
  → transactions/02_transaccion_financiera.sql
  → reports/03_vistas_reportes.sql
  → seeds/04_seed_datos_prueba.sql
  → security/05_seguridad_rls.sql
  → security/06_auth_produccion.sql   (solo producción con Supabase Auth)
```

`ENTREGA_FINAL_EXAMEN.sql` es el consolidado de los tres primeros (entregable 3 de la asignatura). El seed y los scripts de seguridad se cargan aparte para no ensuciar el archivo de entrega.

## Despliegue remoto (Supabase / Proyecto-tetobot)

Aplicado vía MCP en `https://hyeziwpioopnvtfeuqcj.supabase.co` con 4 migraciones:

1. `fase1_schema_8_tablas` → 01
2. `fase1_transaccion_financiera` → 02
3. `fase1_vistas_reportes` → 03
4. `fase1_seguridad_rls` → 05 (RLS y `security_invoker`)

El seed (04) se ejecutó como SQL posterior. Resultado: 8 tablas nuevas + la preexistente `contador_remilia` (intacta, con sus 2 policies y su fila), 3 vistas y la RPC operativa. Los advisories en nivel ERROR se eliminaron; quedan solo WARN esperados por el acceso público de demo con anon key.

## Validación real (PostgreSQL 15 local)

Los 4 scripts se ejecutaron de principio a fin sin errores en una instancia PostgreSQL temporal con los roles `anon`/`authenticated` de Supabase. Resultados comprobados:

- **8 tablas base y 3 vistas** creadas.
- Saldos tras el seed: `C1=225`, `C2=150`, `C3=300`; metas `300/500` y `50/1500`.
- Reporte consolidado: `Udonge=525`, `Aether=450` (sin duplicar la cuenta compartida).
- **ROLLBACK:** un retiro de `99999` lanzó `Saldo insuficiente para realizar el retiro` y no cambió saldos ni movimientos.
- **COMMIT:** un aporte de `10` incrementó el saldo y creó su movimiento.
- `EXPLAIN ANALYZE`: las 3 vistas respondieron en < 1 ms con datos de prueba.

## Tablas obligatorias

`usuarios`, `grupos_ahorro`, `miembros_grupo`, `cuentas_ahorro`, `categorias_financieras`, `eventos_y_metas`, **`movimientos_dinero`** (tabla financiera principal), `recordatorios_y_notas`.

## Reglas críticas

- `cuentas_ahorro`: `PERSONAL` → `id_usuario` NOT NULL y `id_grupo` NULL; `COMPARTIDA` → `id_grupo` NOT NULL y `id_usuario` NULL; `saldo_actual >= 0`.
- `registrar_movimiento_ahorro`: monto > 0, tipo ∈ (`APORTE`, `RETIRO`), bloqueo de fila y rollback atómico si el saldo es insuficiente.
- Las 3 vistas usan `JOIN`/`GROUP BY` sin duplicar sumas.

> EXTENSION_HOOK (Fase 1): cualquier mejora adicional sobre el SQL debe añadirse al final de cada archivo, sin alterar el núcleo ya probado.
