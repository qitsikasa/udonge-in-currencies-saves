# 📌 Contexto y rúbrica (referencia rápida)

Resumen del enunciado `AS - Proyecto Examen 1.pdf` y del `plan_maestro…md`, para que cualquier agente o colaborador tenga el contexto completo sin releer ambos archivos.

## Requisitos obligatorios

1. **Originalidad:** caso de uso propio; prohibido reutilizar `equipos_medicos`, `pacientes`, `citas`. Dominio elegido: **centro de ahorros personales, compartidos y eventos** ("Udonge in currencies saves").
2. **Nombre del proyecto y del sistema:** *Udonge in currencies saves*.
3. **Mínimo 8 tablas** relacionadas con PK, FK y restricciones de integridad.
4. **Tabla financiera obligatoria:** `movimientos_dinero` (importes, conceptos, fechas y estado de pago).
5. **Transacciones reales** sobre esa tabla y su tabla operativa vinculada: `BEGIN`/`COMMIT`/`ROLLBACK` vía función RPC en PostgreSQL/Supabase; revertir ante montos inválidos o saldo insuficiente.
6. **Una interfaz gráfica funcional por tabla** conectada a la BD.
7. **Menú/Header unificado** para saltar entre registros, vista financiera y reportes.
8. **Exactamente 3 vistas de reportes** con `JOIN` y agrupaciones.

## Entregables en MS Teams

| # | Entregable | Detalle |
|---|---|---|
| 1 | Vínculo | URL pública de Cloudflare Pages |
| 2 | Informe final (PDF/Word) | 1) Diagrama E-R → 2) capturas de las 8 vistas de registro + COMMIT/ROLLBACK → 3) capturas de las 3 vistas de reportes |
| 3 | Archivo `.sql` | Creación completa + función transaccional + las 3 consultas `JOIN` |

Defensa presencial obligatoria: registrar datos en cada interfaz y comprobarlos en el Table Editor de Supabase, mostrar las 3 vistas de reportes y demostrar en vivo COMMIT y ROLLBACK.

## Rúbrica (100 puntos)

| Criterio | Puntos | Dónde se cubre |
|---|---:|---|
| Diseño original y estructura SQL (8 tablas + finanzas) | 20 | `database/schema/01_schema_8_tablas.sql` |
| Lógica de consultas (3 JOIN avanzados) | 20 | `database/reports/03_vistas_reportes.sql` |
| Transacciones en tabla financiera | 15 | `database/transactions/02_transaccion_financiera.sql` + `web/src/pages/Movimientos.jsx` |
| Interfaces de registro | 15 | `web/src/components/DataTable.jsx` + `ModalForm.jsx` |
| Interfaces de reportes | 15 | `web/src/pages/Reportes.jsx` |
| Diseño visual (UI) | 5 | Tailwind + atmósferas Frontera/Minimalista |
| Informe final práctico | 5 | `docs/informe-final.pdf` |
| Demostración en aula | 5 | Defensa en vivo |

## Las 5 leyes UX del plan maestro

1. **Cero desorientación:** indicador persistente `Operando como: [Tú / Tu Esposo]` e insignias Personal/Compartida.
2. **Contabilidad mental sin culpa:** 3 cofres diferenciados + total combinado.
3. **Regla de los 5 segundos:** chips `+10`, `+20`, `+50`, selección de cuenta en 1 clic.
4. **Progreso dotado:** barras, hitos 25/50/75/100%, fecha fija vs. tentativa y ritmo sugerido.
5. **Recompensa inmediata:** Modo Frontera (Teyvat–Gensokyo) vs. Minimalista; Embed celebratorio en Discord.

## Mapa fases → archivos

- **Fase 0:** este repo + `docs/FASE_0_CHECKLIST.md`.
- **Fase 1:** `database/01…04` y `ENTREGA_FINAL_EXAMEN.sql`.
- **Fase 2:** `web/` (Dashboard, Movimientos, EventosMetas, Reportes, CRUD, `_headers`).
- **Fase 3:** auditoría QA, diagrama E-R, capturas e informe.
- **Fase 4:** `aws-lambdas/` y comandos Slash.
- **Fase 5:** co-autoría (hooks de extensión).
