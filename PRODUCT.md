# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pareja o grupo pequeño que ahorra por separado y en común: gestiona cofres personales, el cofre del otro integrante y un cofre compartido, además de eventos y metas. Audiencia secundaria confirmada: docente/auditor que evalúa y defiende el proyecto. Según la entrevista, ambas audiencias importan por igual: es un producto real para parejas y, al mismo tiempo, un escaparate evaluable de la asignatura.

## Product Purpose

Permitir registrar aportes y retiros con contabilidad mental clara, seguir metas con progreso visible y consultar reportes fiables. El éxito se define por el uso real y la creación de hábito —la pareja vuelve cada día a registrar ahorros—, con la rúbrica académica como marco que delimita el trabajo, no como sustituto del uso.

## Positioning

Centro de ahorros con un mecanismo propio: tres cofres diferenciados más un total combinado, indicador persistente de quién está operando, y una RPC financiera atómica que confirma o revierte cada movimiento ante saldo insuficiente. El caso de uso es original: no reutiliza `equipos_medicos`, `pacientes` ni `citas`. La doble identidad visual —atmósfera Frontera (Teyvat–Gensokyo) frente a Minimalista— permite el mismo producto para la pareja y para una demostración formal.

## Operating Context

- Flujo diario: Dashboard con 3 cofres + total combinado; chips rápidos `+10`, `+20`, `+50`; selección de cuenta en un clic; selector de usuario activo persistido en `localStorage`.
- Movimientos: `+ Añadir Ahorro` / `- Retirar Dinero` vía `supabase.rpc('registrar_movimiento_ahorro', …)`, con prevención de doble clic y banners visibles de COMMIT/ROLLBACK.
- Metas: eventos con barra de progreso, hitos 25/50/75/100%, etiqueta Fecha Fija vs. Tentativa y ritmo de ahorro semanal sugerido.
- Administración: CRUD reutilizable para las 8 tablas y 3 pantallas de reportes; header unificado que agrupa las vistas por intención.
- Defensa presencial: registrar datos en cada interfaz, comprobarlos en el Table Editor de Supabase, mostrar los 3 reportes y demostrar en vivo COMMIT y ROLLBACK.
- Entregables: URL pública de Cloudflare Workers, informe final PDF/Word y archivo `.sql` consolidado, enviados a MS Teams.
- Despliegue actual: <https://udonge-in-currencies-saves.pages.dev> (Cloudflare Pages, build estático de `web/` con `_redirects` para SPA).

## Capabilities and Constraints

- 8 tablas PostgreSQL: `usuarios`, `grupos_ahorro`, `miembros_grupo`, `cuentas_ahorro`, `categorias_financieras`, `eventos_y_metas`, `movimientos_dinero` (financiera principal) y `recordatorios_y_notas`.
- RPC `registrar_movimiento_ahorro`: monto > 0, tipo `APORTE`/`RETIRO`, bloqueo `FOR UPDATE` y rollback atómico si el saldo es insuficiente.
- Exactamente 3 vistas de reportes con `JOIN` y `GROUP BY` que no duplican la cuenta compartida.
- Regla de integridad: cuenta `PERSONAL` → `id_usuario` NOT NULL y `id_grupo` NULL; cuenta `COMPARTIDA` → `id_grupo` NOT NULL y `id_usuario` NULL; `saldo_actual >= 0`.
- Backend Supabase (Proyecto-tetobot, ref `hyeziwpioopnvtfeuqcj`); frontend sin backend intermedio con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- Seguridad: `service_role`, `BOT_TOKEN` y cualquier credencial privada nunca entra en el repo ni en el frontend; acceso público de demo con anon key. La tabla preexistente `public.contador_remilia` debe permanecer intacta.
- Idioma de la interfaz: español. Objetivo de accesibilidad: WCAG AA (confirmado en entrevista).
- Convención de co-autoría: puntos de extensión `// EXTENSION_HOOK:` (React) y `# EXTENSION_HOOK:` (Python/SQL) para la integración final del esposo; el núcleo ya probado no se reescribe.
- Decisiones abiertas / fuera de alcance hasta ahora: Fase 3 (informe final, diagrama E-R y capturas), Fase 4 (Lambdas, API Gateway, EventBridge y bot de Discord) y Fase 5 (co-autoría en GitHub). No se inventan resultados para estas fases.

## Brand Commitments

- Nombre del proyecto y del sistema: *Udonge in currencies saves*.
- Atmósferas: **Modo Frontera** (Teyvat–Gensokyo, cálido/dorado, lenguaje de *Mora y Ofrendas*) y **Modo Minimalista** para demostraciones formales; selector de atmósfera en el header.
- Indicador persistente `Operando como: [Tú / Tu Esposo]` e insignias Personal/Compartida.
- Las 5 leyes UX del plan maestro son compromisos de producto: cero desorientación, contabilidad mental sin culpa, regla de los 5 segundos, progreso dotado y recompensa inmediata (embed celebratorio en Discord).
- Convención de co-autoría con hooks de extensión y figuras como co-creadores en GitHub y portafolios.

## Evidence on Hand

- Enunciado: `AS - Proyecto Examen 1.pdf`; contexto completo y rúbrica de 100 puntos en `docs/CONTEXTO_Y_RUBRICA.md` y `plan_maestro_de_producci_n_psicolog_a_ux_y_prompts_ia.md`.
- SQL validado de extremo a extremo en PostgreSQL 15 local: 8 tablas + 3 vistas, saldos `C1=225`, `C2=150`, `C3=300`, metas `300/500` y `50/1500`; ROLLBACK por saldo insuficiente y COMMIT de aporte comprobados; `EXPLAIN ANALYZE` < 1 ms por vista.
- Migraciones aplicadas en Supabase (schema, RPC, vistas, seed y RLS); URL pública desplegada y verificada.
- Ausencias que no deben fabricarse: no hay testimonios, clientes, benchmarks ni métricas de uso real; el informe final, el diagrama E-R, las capturas, las Lambdas y el bot de Discord están aún pendientes.

## Product Principles

1. Cero desorientación: en cada pantalla queda claro qué cofre se usa y quién opera.
2. Contabilidad mental sin culpa: lo personal y lo compartido nunca se mezclan en la misma cifra sin etiquetar.
3. Fricción mínima: anotar un ahorro cuesta como máximo tres toques.
4. Progreso dotado: las metas muestran hitos y ritmo sugerido, nunca números fríos.
5. Veracidad transaccional: cada movimiento es verificable en BD, con COMMIT y ROLLBACK demostrables.

## Accessibility & Inclusion

Interfaz en español para todos los públicos del producto. Objetivo WCAG AA confirmado en la entrevista. Los indicadores de contexto (usuario activo y tipo de cofre) son parte de la orientación, no decoración.
