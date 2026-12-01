# 🚀 Plan Maestro de Producción, Psicología UX y Prompts de Agentes IA
**Proyecto:** Udonge in currencies saves — Centro de Ahorros Personales, Compartidos y Eventos  
**Autoría y Flujo de Equipo:** Desarrollado íntegramente en sus fases base (0 a 4) por la autora principal, con puntos de extensión modulares y un checklist de cierre (Fase 5) preparados para que su esposo integre sus propias mejoras al final y ambos figuren como co-creadores en GitHub y en sus portafolios.  
**Stack:** PostgreSQL (Supabase) + Vite/React/Tailwind (Cloudflare Pages) + AWS Lambda/API Gateway + Discord Bot  
**Enfoque:** Cumplimiento 100% de Rúbrica Académica + Arquitectura Sin Sobre-Ingeniería + Diseño Conductual de Alto Engagement  

---

## 🧠 0. Principios de Psicología, Engagement y Orientación (Anti-Abandono)

Todo agente que toque la interfaz o el bot debe aplicar estas **5 leyes de experiencia de usuario** para que el usuario entienda el sistema en 5 segundos y quiera volver cada día:

1. **Arquitectura de "Cero Desorientación" (Orientación Espacial Clara):**
   - El usuario nunca debe preguntarse *"¿dónde estoy?"* ni *"¿en qué cuenta estoy metiendo dinero?"*.
   - **Indicador de Contexto Persistente:** En la parte superior siempre es visible quién está operando (`Operando como: [Tú / Tu Esposo]`) y cada tarjeta/formulario identifica con insignias de color si el dinero es **Personal (Mío)** o **Compartido (Nuestro)**.
   - **Menú Agrupado por Intención (no por nombres técnicos de tablas):** El Header agrupa las vistas de forma intuitiva: *Inicio (Cofres)*, *Mover Dinero*, *Eventos y Viajes*, *Reportes (3)* y un menú desplegable *"Administrar Catálogos"* que da acceso directo a las 8 tablas exigidas por la rúbrica.
2. **Contabilidad Mental Sin Culpa (*Mental Accounting*):**
   - El Dashboard abre con **3 tarjetas grandes y diferenciadas**: **Tu Cofre Personal**, **Cofre de tu Pareja/Grupo** y **Nuestro Cofre Compartido** (+ el Total Combinado). Esto elimina la fricción emocional de mezclar gastos propios con metas juntos.
3. **Regla de los 5 Segundos (Cero Fricción):**
   - Anotar un ahorro debe tomar máximo 3 toques. Se incluyen **chips de monto rápido (`+10`, `+20`, `+50`)**, selección de cuenta en 1 clic y pre-selección inteligente del usuario activo.
4. **Progreso Dotado y Urgencia Positiva (*Endowed Progress*):**
   - Las metas y viajes nunca se muestran como simples números fríos: usan **barras de progreso visuales**, hitos (`25%`, `50%`, `75%`, `¡Meta Lograda!`), etiqueta clara de *Fecha Fija* vs. *Fecha Tentativa*, y un micro-texto motivador (*"Faltan $45 • Ritmo sugerido: $15/semana"*).
5. **Recompensa Inmediata y Doble Identidad Visual:**
   - Selector de atmósfera en el Header: **Modo Frontera (Teyvat–Gensokyo)** con estética cálida/dorada y lenguaje de *Mora y Ofrendas*, o **Modo Minimalista** para cualquier otro grupo o demostración formal.
   - En Discord, cada aporte dispara un *Embed* celebratorio con barra de progreso visual que refuerza el hábito en pareja.

---

## 📅 1. Línea de Tiempo y Checklist de Producción (TO-DO)

### Fase 0: Preparación del Entorno (Autora Principal)
- [ ] Crear repositorio en GitHub con la estructura limpia (`docs/`, `database/`, `web/`, `aws-lambdas/`).
- [ ] Crear proyecto gratuito en **Supabase** y guardar `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Crear aplicación en el **Discord Developer Portal** y guardar `APPLICATION_ID`, `PUBLIC_KEY` y `BOT_TOKEN`.
- [ ] Verificar acceso a **Cloudflare Pages** y al **AWS Academy Learner Lab**.

### Fase 1: Núcleo de Base de Datos y Transacciones **[CRÍTICO EXAMEN]**
- [ ] Ejecutar **Prompt Agente 1 (DBA)** para generar `01_schema_8_tablas.sql`, `02_transaccion_financiera.sql`, `03_vistas_reportes.sql` y `04_seed_datos_prueba.sql`.
- [ ] Ejecutar los scripts en el SQL Editor de Supabase y comprobar las 8 tablas, llaves foráneas, restricciones `CHECK` e índices.
- [ ] Probar manualmente en SQL la función RPC con un `APORTE` exitoso (`COMMIT`) y un `RETIRO` mayor al saldo (`ROLLBACK`).
- [ ] Verificar con `EXPLAIN ANALYZE` que las 3 vistas `JOIN` responden rápido y sin duplicar sumas.
- [ ] Consolidar el archivo único `database/ENTREGA_FINAL_EXAMEN.sql`.

### Fase 2: Frontend Web, Psicología UX y Seguridad Edge **[CRÍTICO EXAMEN]**
- [ ] Ejecutar **Prompt Agente 2 (Frontend + Product UX)** para construir `web/` (Vite + React + Tailwind).
- [ ] Verificar la claridad visual: 3 cofres principales en Dashboard, chips rápidos (`+10`, `+20`, `+50`), barras de progreso en eventos y navegación sin pérdida hacia las **8 tablas** y **3 reportes**.
- [ ] Probar en `Movimientos.jsx` el botón `+ Añadir Ahorro` (`COMMIT`) y `- Retirar Dinero` con saldo insuficiente (`ROLLBACK` con mensaje claro).
- [ ] Configurar `web/public/_headers` y desplegar en **Cloudflare Pages** obteniendo la URL pública.

### Fase 3: Auditoría QA y Entregables Académicos **[CRÍTICO EXAMEN]**
- [ ] Ejecutar **Prompt Agente 3 (QA, Rendimiento & UX Reviewer)** sobre el SQL y el frontend.
- [ ] Diseñar el **Diagrama Entidad-Relación (E-R)** destacando `movimientos_dinero`.
- [ ] Capturar pantallas en orden estricto: Diagrama E-R → 8 vistas de registro → Prueba de transacción (`COMMIT` y `ROLLBACK`) → 3 vistas de reportes.
- [ ] Armar `docs/informe-final.pdf` y subir los 3 entregables obligatorios a MS Teams (URL, PDF y `.sql`).

### Fase 4: Microservicios AWS Lambda y Bot de Discord (Post-Core)
- [ ] Ejecutar **Prompt Agente 4 (Cloud & Engagement Bot Engineer)** para generar `aws-lambdas/discord-bot-handler/` y `aws-lambdas/notifier-cron/`.
- [ ] Desplegar Lambda #1 en AWS Learner Lab (fuera de VPC) conectada a **API Gateway (HTTP API)**.
- [ ] Registrar la URL en Discord y probar `/saldos`, `/aportar`, `/retirar`, `/eventos` y `/nota`.
- [ ] Configurar **EventBridge** para disparar Lambda #2 (recordatorios automáticos de metas cercanas) hacia Discord Webhook.

### Fase 5: Cierre Colaborativo y Portafolio Dual (Integración Final de tu Esposo)
- [ ] Invitar a su cuenta de GitHub como **Collaborator** del repositorio una vez terminado el núcleo.
- [ ] Dejar que integre por su cuenta cualquiera de los **módulos de cierre** listados en la Sección 4 (ej. comando `/nota` o `/recuerdo` en Discord, sección de "Cápsula de Recuerdos" en el Dashboard, o documentación técnica y diagramas en `README.md`).
- [ ] Hacer `git push` desde su cuenta para que figure oficialmente en **Contributors** y ambos puedan fijar el proyecto en sus perfiles de GitHub, CV y LinkedIn.

---

## 🤖 2. Prompts de Agentes Especializados (Para IA Local o Asistentes)

> **Nota de Contexto para la IA:** Este proyecto está siendo construido inicialmente de forma individual por su desarrolladora principal, pero debe dejar comentarios claros (`// EXTENSION_HOOK: ...` o `# EXTENSION_HOOK: ...`) en lugares estratégicos para que una segunda persona pueda agregar mejoras finales sin romper la base ya probada.

---

### 🗄️ AGENTE 1: Arquitecto de Bases de Datos PostgreSQL (DBA Senior)
**Objetivo:** Construir el motor relacional de 8 tablas, índices de rendimiento, transacción atómica `FOR UPDATE` y las 3 vistas `JOIN`.

```text
Actúa como un Arquitecto Senior de Bases de Datos PostgreSQL especializado en Supabase y sistemas financieros.
Escribe el código SQL completo, limpio y listo para ejecutar en PostgreSQL 15+ para "Udonge in currencies saves", un Gestor de Ahorros Personales y Compartidos con Eventos y Metas.

REQUISITOS ESTRICTOS:
1. Crea EXACTAMENTE 8 tablas normalizadas con llaves primarias (SERIAL/IDENTITY), llaves foráneas, restricciones CHECK y valores por defecto:
   - `usuarios` (id_usuario, nombre, alias_discord, email, fecha_registro)
   - `grupos_ahorro` (id_grupo, nombre_grupo, descripcion, fecha_creacion)
   - `miembros_grupo` (id_miembro, id_grupo FK, id_usuario FK, rol, fecha_union, UNIQUE(id_grupo, id_usuario))
   - `cuentas_ahorro` (id_cuenta, nombre_cuenta, tipo_cuenta CHECK IN ('PERSONAL','COMPARTIDA'), id_usuario FK nullable, id_grupo FK nullable, saldo_actual NUMERIC(12,2) DEFAULT 0 CHECK (saldo_actual >= 0), moneda VARCHAR(10) DEFAULT 'USD', estado VARCHAR(20) DEFAULT 'ACTIVA'). Incluye un CHECK constraint que garantice: si tipo_cuenta='PERSONAL' -> id_usuario IS NOT NULL AND id_grupo IS NULL; si tipo_cuenta='COMPARTIDA' -> id_grupo IS NOT NULL AND id_usuario IS NULL.
   - `categorias_financieras` (id_categoria, nombre, tipo_alcance CHECK IN ('PERSONAL','GRUPAL','AMBOS'), descripcion)
   - `eventos_y_metas` (id_evento, titulo, descripcion, fecha_evento DATE, es_fecha_tentativa BOOLEAN DEFAULT FALSE, monto_objetivo NUMERIC(12,2) CHECK (monto_objetivo > 0), monto_acumulado NUMERIC(12,2) DEFAULT 0 CHECK (monto_acumulado >= 0), id_cuenta FK, id_categoria FK, estado VARCHAR(20) DEFAULT 'PENDIENTE')
   - `movimientos_dinero` (TABLA FINANCIERA PRINCIPAL: id_movimiento, id_cuenta FK, id_usuario FK, id_evento FK nullable, tipo_movimiento CHECK IN ('APORTE','RETIRO'), monto NUMERIC(12,2) CHECK (monto > 0), concepto TEXT, estado_pago VARCHAR(20) DEFAULT 'CONFIRMADO', fecha_movimiento TIMESTAMPTZ DEFAULT NOW())
   - `recordatorios_y_notas` (id_nota, id_evento FK nullable, id_usuario FK, mensaje TEXT NOT NULL, fecha_recordatorio DATE, notificado BOOLEAN DEFAULT FALSE)

2. RENDIMIENTO E ÍNDICES:
   - Crea índices explícitos (`CREATE INDEX`) en todas las llaves foráneas y en `movimientos_dinero(fecha_movimiento)`.

3. FUNCIÓN TRANSACCIONAL RPC (`registrar_movimiento_ahorro`):
   - Parámetros: `(p_id_cuenta INT, p_id_usuario INT, p_id_evento INT, p_tipo VARCHAR, p_monto NUMERIC, p_concepto TEXT)`.
   - Usa `SELECT saldo_actual FROM cuentas_ahorro WHERE id_cuenta = p_id_cuenta AND estado = 'ACTIVA' FOR UPDATE;` para bloquear la fila y evitar condiciones de carrera.
   - Valida `p_monto > 0` y `p_tipo IN ('APORTE', 'RETIRO')`.
   - Si es `'RETIRO'` y `saldo_actual < p_monto`, lanza `RAISE EXCEPTION 'Saldo insuficiente para realizar el retiro'` (provocando ROLLBACK atómico).
   - Inserta en `movimientos_dinero`, actualiza `cuentas_ahorro.saldo_actual` y, si `p_id_evento IS NOT NULL`, actualiza `eventos_y_metas.monto_acumulado` (marcando estado='COMPLETADO' si alcanza `monto_objetivo`).
   - Retorna JSON con el resultado y el nuevo saldo.

4. EXACTAMENTE 3 VISTAS DE REPORTES (`CREATE OR REPLACE VIEW` con JOIN y GROUP BY, evitando inflación de sumas):
   - `vw_reporte_consolidado_saldos`: Muestra por usuario su saldo total en cuentas personales, el saldo total en cuentas compartidas de sus grupos y la suma total combinada.
   - `vw_reporte_progreso_eventos`: Cruza `eventos_y_metas`, `categorias_financieras`, `cuentas_ahorro` y `movimientos_dinero` mostrando fecha, si es tentativa, monto objetivo, acumulado, faltante, porcentaje de avance y total de movimientos.
   - `vw_reporte_actividad_categorias`: Cruza `movimientos_dinero`, `usuarios`, `cuentas_ahorro` y `categorias_financieras` agrupando total aportado, total retirado y balance neto por persona, categoría y tipo de cuenta.

5. DATOS SEMILLA (`INSERT`):
   - Inserta datos realistas para 2 usuarios (pareja), 1 grupo compartido ("Santuario Teyvat-Gensokyo"), 2 cuentas personales, 1 cuenta compartida, categorías, 2 eventos/viajes (uno fecha fija y otro tentativa) y movimientos iniciales.

Separa el output en los 4 archivos (`01_schema_8_tablas.sql`, `02_transaccion_financiera.sql`, `03_vistas_reportes.sql`, `04_seed_datos_prueba.sql`) completos y sin omisiones.
```

---

### 🎨 AGENTE 2: Frontend Lead & Product Designer (Psicología UX + React + Tailwind)
**Objetivo:** Construir una interfaz intuitiva, anti-desorientación y de alto *engagement* conectada a Supabase, dejando hooks limpios para futuras mejoras.

```text
Actúa como un Senior Frontend Developer y Product Designer especializado en psicología del comportamiento y engagement para apps financieras personales.
Construye el código completo de la aplicación web en `web/` (Vite + React + Tailwind CSS + `@supabase/supabase-js`) conectada a Supabase.

CONTEXTO DE DESARROLLO:
- Este código lo construirá una sola desarrolladora de principio a fin, pero deja comentarios claros `// EXTENSION_HOOK:` en `Dashboard.jsx` (ej. para añadir un widget de Cápsula de Recuerdos desde `recordatorios_y_notas`) y en `Reportes.jsx` (ej. para añadir exportación CSV o filtros extra) para que un co-autor pueda sumar su aporte al final sin tocar el núcleo.

REQUISITOS DE PSICOLOGÍA UX, ENGAGEMENT Y ORIENTACIÓN:
1. HEADER UNIFICADO Y ORIENTACIÓN CONSTANTE:
   - Barra de navegación clara con indicador visible de contexto: Selector de "Usuario Activo" (guardado en `localStorage`) + Selector de atmósfera visual ("Modo Frontera: Teyvat-Gensokyo" con acentos dorados/místicos vs "Modo Minimalista").
   - Navegación intuitiva organizada para que el usuario nunca se pierda:
     * Enlaces directos: `Dashboard`, `Mover Dinero`, `Eventos y Metas`, `Reportes (3)`.
     * Menú desplegable o pestañas ordenadas para acceder y administrar las **8 tablas obligatorias** (`Usuarios`, `Grupos`, `Miembros`, `Cuentas`, `Categorías`, `Eventos/Metas`, `Movimientos`, `Recordatorios`) con breadcrumb/título explicativo en cada vista.

2. DASHBOARD DE CONTABILIDAD MENTAL (`Dashboard.jsx`):
   - 3 tarjetas destacadas en la parte superior con códigos de color claros:
     1) **Tu Cofre Personal** (dinero propio sin culpa).
     2) **Cofre de tu Pareja / Otros** (transparencia individual).
     3) **Nuestro Cofre Compartido** + **Total Consolidado** (visión de equipo).
   - Widget "Acción Rápida en 5 Segundos": permite elegir cuenta/meta y sumar dinero con 1 clic usando chips rápidos (`+10`, `+20`, `+50`).
   - Vista previa de los eventos más cercanos con barras de progreso visuales.

3. VISTA DE MOVIMIENTOS Y TRANSACCIÓN ATÓMICA (`Movimientos.jsx`):
   - Botones grandes y diferenciados: **"+ Añadir Ahorro (APORTE)"** (verde/dorado) y **"- Retirar Dinero (RETIRO)"** (coral/ámbar), acompañados de chips de monto rápido (`+10`, `+20`, `+50`).
   - Invoca `supabase.rpc('registrar_movimiento_ahorro', {...})`.
   - Deshabilita los botones mientras procesa (`loading`) para prevenir doble clic.
   - Muestra un banner de confirmación celebratorio al hacer `COMMIT` y un banner de alerta claro explicando el motivo cuando PostgreSQL ejecuta `ROLLBACK` (por ejemplo, al intentar retirar más saldo del disponible).

4. EVENTOS Y METAS CON PROGRESO DOTADO (`EventosMetas.jsx`):
   - Tarjetas visuales para cada evento/viaje mostrando: insignia de **Fecha Fija** vs **Fecha Tentativa**, barra de progreso con porcentaje, hitos visuales, dinero faltante y cálculo automático del **ritmo de ahorro sugerido por semana** según los días restantes.

5. CRUD REUTILIZABLE Y REPORTES:
   - Usa componentes genéricos (`DataTable.jsx` y `ModalForm.jsx`) para listar e insertar registros en las 8 tablas sin duplicar código.
   - `Reportes.jsx`: Muestra visualmente (con tarjetas resumen, barras y tablas limpias) las 3 vistas SQL (`vw_reporte_consolidado_saldos`, `vw_reporte_progreso_eventos`, `vw_reporte_actividad_categorias`).

6. SEGURIDAD EDGE:
   - Incluye `web/public/_headers` con `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin` para Cloudflare Pages.

Entrega la estructura de archivos y todo el código funcional completo sin placeholders.
```

---

### 🔍 AGENTE 3: Auditor QA, Rendimiento y Fricción UX (Code Reviewer)
**Objetivo:** Eliminar bugs técnicos, riesgos de concurrencia y puntos donde el usuario pueda confundirse.

```text
Actúa como un Ingeniero QA Senior y Especialista en Usabilidad (UX Audit).
Audita los scripts SQL y el código React/Supabase que te proporcionaré verificando estrictamente estos 4 pilares:

1. INTEGRIDAD TRANSACCIONAL Y RENDIMIENTO SQL:
   - Confirma que `registrar_movimiento_ahorro` use `FOR UPDATE`, valide montos > 0 y ejecute `ROLLBACK` completo ante saldo insuficiente sin dejar filas huérfanas.
   - Revisa las 3 vistas `JOIN` para asegurar que no haya productos cartesianos ni duplicación de sumas (`SUM`) al unir múltiples tablas 1:N, y que existan índices en las FKs.
2. PRUEBAS DE RESILIENCIA EN FRONTEND:
   - Verifica qué ocurre si las tablas están vacías (`[]`) o si un campo nullable (`id_evento`, `id_grupo`) es `null`: la UI debe mostrar un estado vacío amigable ("Aún no hay registros, crea el primero") en lugar de romperse.
   - Valida que los tipos enviados al RPC (`Number`, `null`) coincidan con PostgreSQL.
3. AUDITORÍA ANTI-DESORIENTACIÓN UX:
   - Revisa si el usuario siempre sabe qué cuenta es `PERSONAL` vs `COMPARTIDA` antes de confirmar un movimiento.
   - Verifica que los mensajes de error del `ROLLBACK` sean comprensibles para un humano (ej. "Saldo insuficiente en este cofre") y no código crudo ilegible.
4. SEGURIDAD:
   - Verifica que ninguna `service_role` key esté en el código frontend.

Entrega hallazgos clasificados por severidad (Alta/Media/Baja) junto con el código corregido listo para aplicar.
```

---

### ☁️ AGENTE 4: Ingeniero Cloud Serverless & Bot Engagement (AWS Lambda + Discord)
**Objetivo:** Crear el bot de Discord 100% serverless sobre AWS Lambda con respuestas celebratorias, recordatorios automáticos y puntos de extensión para el co-autor.

```text
Actúa como un Ingeniero Cloud Serverless Senior (AWS Lambda, API Gateway HTTP API, EventBridge) y Diseñador de Bots conversacionales en Discord.
Escribe el código completo en Python 3.12 (usando únicamente `PyNaCl` y `urllib.request` nativo para cold start ultrarrápido, fuera de VPC) para conectar Discord con Supabase REST/RPC:

1. LAMBDA #1: `aws-lambdas/discord-bot-handler/lambda_function.py`
   - Recibe webhooks POST de Discord vía AWS API Gateway HTTP API v2.
   - Verifica firma Ed25519 con `DISCORD_PUBLIC_KEY` y responde al PING (type 1).
   - Implementa 4 Slash Commands con diseño visual limpio (Embeds con colores, emojis y barras de progreso textuales `[████░░] 70%`):
     * `/saldos`: Consulta `vw_reporte_consolidado_saldos` y muestra claramente el saldo personal de cada uno, el cofre compartido y el total combinado.
     * `/aportar` (`cuenta_id`, `monto`, `concepto`, `evento_id` opcional): Ejecuta `POST /rest/v1/rpc/registrar_movimiento_ahorro` con `'APORTE'` y responde con un Embed celebratorio mostrando el nuevo saldo y motivando el hábito.
     * `/retirar` (`cuenta_id`, `monto`, `concepto`): Ejecuta el RPC con `'RETIRO'`. Si Supabase devuelve error de saldo insuficiente (ROLLBACK), responde con un Embed amigable explicando que el cofre fue protegido y no se descontó nada.
     * `/eventos`: Consulta `vw_reporte_progreso_eventos` y lista próximas fechas (indicando si son tentativas), barra de avance y cuánto falta ahorrar.
   - Deja un bloque `# EXTENSION_HOOK: Añadir comando /nota o /recuerdo` bien estructurado para que un segundo desarrollador pueda sumar ese comando fácilmente al final.

2. LAMBDA #2: `aws-lambdas/notifier-cron/lambda_function.py`
   - Disparada diariamente por Amazon EventBridge Scheduler.
   - Revisa en Supabase eventos pendientes a <= 15 días de su fecha y recordatorios activos (`notificado = false`).
   - Envía un Embed cálido y accionable a `DISCORD_WEBHOOK_URL` recordando la fecha y el ahorro sugerido, y marca el recordatorio como `notificado = true`.

3. Incluye `register_commands.py` (para registrar los comandos Slash en Discord vía API) y los pasos exactos de despliegue en AWS Learner Lab.
```

---

## 🧠 3. Prompt Maestro Único (Para IA Local Autónoma / Cursor / Cline)

Pega este prompt en tu editor con agente autónomo para que genere todo el monorepo respetando la arquitectura, la rúbrica, la psicología de usuario y los hooks de extensión:

```text
Eres un Equipo de Ingeniería Full-Stack, DBA, Cloud Architect y Product Designer trabajando en modo autónomo. Construye desde cero el proyecto completo "Udonge in currencies saves: Santuario de Ahorros Personales, Compartidos y Eventos", cumpliendo tanto una rúbrica académica estricta de bases de datos como un diseño psicológico de alto engagement que evite que el usuario se pierda o abandone la app.

CONTEXTO DE EQUIPO:
- La autora principal desarrollará toda la arquitectura completa de principio a fin, pero el código debe incluir comentarios `// EXTENSION_HOOK:` y `# EXTENSION_HOOK:` en lugares modulares (Dashboard, Reportes, Bot de Discord y README) para que su esposo pueda agregar sus propias mejoras al final del proyecto y ambos figuren como co-creadores en GitHub y en sus portafolios.

ESTRUCTURA DE ARCHIVOS OBLIGATORIA:
- `database/schema/01_schema_8_tablas.sql`
- `database/transactions/02_transaccion_financiera.sql`
- `database/reports/03_vistas_reportes.sql`
- `database/seeds/04_seed_datos_prueba.sql`
- `database/ENTREGA_FINAL_EXAMEN.sql` (consolidado limpio de 01, 02 y 03)
- `database/security/05_seguridad_rls.sql` y `database/security/06_auth_produccion.sql`
- `web/` (Vite + React + Tailwind CSS + `@supabase/supabase-js` + `web/public/_headers`)
- `aws-lambdas/discord-bot-handler/lambda_function.py`, `requirements.txt`, `register_commands.py`
- `aws-lambdas/notifier-cron/lambda_function.py`
- `.env.example`, `.gitignore`, `README.md`

REGLAS TÉCNICAS Y DE EXPERIENCIA DE USUARIO:
1. BASE DE DATOS (PostgreSQL / Supabase):
   - Exactamente 8 tablas: `usuarios`, `grupos_ahorro`, `miembros_grupo`, `cuentas_ahorro`, `categorias_financieras`, `eventos_y_metas`, `movimientos_dinero` (tabla financiera principal) y `recordatorios_y_notas`.
   - `cuentas_ahorro` diferencia `'PERSONAL'` (`id_usuario` NOT NULL, `id_grupo` NULL) y `'COMPARTIDA'` (`id_grupo` NOT NULL, `id_usuario` NULL) mediante `CHECK` constraints y `saldo_actual >= 0`.
   - Índices explícitos en todas las FKs y fechas.
   - Función transaccional RPC `registrar_movimiento_ahorro` con bloqueo `SELECT ... FOR UPDATE`, validación de monto > 0 y validación de saldo en retiros (`RAISE EXCEPTION` para ejecutar `ROLLBACK` atómico si el saldo no alcanza). Actualiza atómicamente `movimientos_dinero`, `cuentas_ahorro` y `eventos_y_metas`.
   - 3 vistas SQL (`CREATE OR REPLACE VIEW`) con `JOIN` y `GROUP BY` sin inflación de sumas: `vw_reporte_consolidado_saldos`, `vw_reporte_progreso_eventos` y `vw_reporte_actividad_categorias`.

2. FRONTEND WEB CON PSICOLOGÍA UX (`web/`):
   - Sin backend intermedio: conexión directa a Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
   - Header unificado con: selector de Usuario Activo (`localStorage`), selector de atmósfera visual ("Frontera Teyvat-Gensokyo" vs "Minimalista"), enlaces principales (`Dashboard`, `Mover Dinero`, `Eventos y Metas`, `Reportes`) y acceso ordenado a las 8 tablas CRUD (`DataTable.jsx`, `ModalForm.jsx`).
   - Dashboard con contabilidad mental clara: 3 tarjetas grandes (Tu Cofre Personal, Cofre de Pareja/Otros, Nuestro Cofre Compartido + Total) y widget de aporte rápido con chips (`+10`, `+20`, `+50`).
   - `Movimientos.jsx`: botones `+ Añadir Ahorro` y `- Retirar Dinero`, prevención de doble clic y banners claros para `COMMIT` y `ROLLBACK`.
   - `EventosMetas.jsx`: barras de progreso, badge de fecha fija/tentativa y cálculo de ahorro semanal sugerido.
   - `Reportes.jsx`: visualización gráfica de las 3 vistas SQL.

3. AWS LAMBDAS (`aws-lambdas/`):
   - Python 3.12 ligero (`PyNaCl` + `urllib.request`, fuera de VPC) para responder Slash Commands de Discord vía API Gateway (`/saldos`, `/aportar`, `/retirar`, `/eventos`) con Embeds motivadores y barras de progreso, más Lambda cron para EventBridge que notifica fechas próximas vía Discord Webhook.

Genera todos los archivos fase por fase verificando consistencia exacta de nombres de tablas, columnas, tipos de datos y RPC entre SQL, React y Python.
```

---

## 🤝 4. Guía Rápida para el Aporte Final de tu Esposo (Cierre de Portafolio)

Cuando tú ya tengas todo el sistema desplegado y calificado, él puede clonar el repositorio y elegir **1 o 2 tareas autocontenidas** (donde ya quedaron listos los `EXTENSION_HOOK`) para hacer su propio `git push`:

1. **Comando `/nota` o `/recuerdo` en Discord (`aws-lambdas/discord-bot-handler/`):** Conectar el comando Slash para guardar mensajes rápidos en la tabla `recordatorios_y_notas` directamente desde el chat de pareja.
2. **Widget "Cápsula de Recuerdos" en el Dashboard (`web/src/pages/Dashboard.jsx`):** Mostrar una tarjeta aleatoria con notas/recuerdos guardados de sus viajes o metas próximas.
3. **Botón "Exportar Reporte a CSV" (`web/src/pages/Reportes.jsx`):** Permitir descargar los resultados de cualquiera de las 3 vistas `JOIN` en formato CSV.
4. **Documentación y Diagrama de Arquitectura (`README.md` + `docs/`):** Redactar la guía de despliegue, explicar las decisiones de red/cloud (Cloudflare + Supabase + AWS) y añadir las capturas finales del sistema en funcionamiento.