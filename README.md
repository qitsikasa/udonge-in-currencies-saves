# 💰 Udonge in currencies saves — Centro de Ahorros Personales, Compartidos y Eventos

Proyecto final de la asignatura **AS – Proyecto Examen**: sistema relacional original con interfaces gráficas, gestión financiera y transacciones atómicas. La interfaz ofrece dos atmósferas visuales: **Frontera** (Teyvat–Gensokyo) y **Minimalista**.

## 🔗 Despliegue público (Entregable 1)

**<https://udonge-in-currencies-saves.pages.dev>**

Desplegado en **Cloudflare Pages** mediante *Direct Upload* del build de `web/` (`web/dist-pages.zip`, que incluye `_redirects` para SPA). El despliegue anterior en Workers sigue disponible como <https://udonge-saves-app.qiqimiuwu.workers.dev>, pero la URL oficial es la de Pages. Se configuró **Not found handling = single-page-application** para que las rutas de React (`/movimientos`, `/eventos`, `/reportes`, `/admin/:tabla`) sirvan `index.html`. El ZIP usado quedó en `web/dist.zip` para reproducir el deploy; `_headers` viaja en el build con `X-Frame-Options`, `nosniff` y `Referrer-Policy`.

La interfaz se renovó completa bajo la dirección **"archivador de bolsillos"**: fondos claros, paleta funcional de la bandera trans (azul = tuyo, rosa = del otro / tentativo, marino = nuestro), tres fundas con lengüeta y regla de llenado, iconos SVG y contexto persistente. El sistema visual está documentado en [`DESIGN.md`](DESIGN.md) y `.impeccable/design.json`. Auditoría Lighthouse SEO: **100/100** (`web/public/robots.txt`).

> Modelo propio: **no** reutiliza el caso de práctica (`equipos_medicos`, `pacientes`, `citas`). El dominio es un centro de ahorros para pareja/grupo con cofres personales, cofres compartidos, eventos/metas y movimientos de dinero.

## Stack

| Capa | Tecnología | Despliegue |
|---|---|---|
| Base de datos | PostgreSQL 15+ (8 tablas, RPC con `FOR UPDATE`, 3 vistas JOIN) | Supabase |
| Web | Vite + React + Tailwind CSS + `@supabase/supabase-js` | Cloudflare Pages |
| Microservicios | Python 3.12 (PyNaCl + `urllib.request`, fuera de VPC) | AWS Lambda + API Gateway HTTP API + EventBridge |
| Engagement | Embeds celebratorios, barras de progreso, recordatorios | Discord Bot |

## Estado de fases

| Fase | Estado | Entregable principal |
|---|---|---|
| **0 — Preparación del entorno** | ✅ Repo, Supabase, Discord, Cloudflare y AWS listos | Este repo + `docs/FASE_0_CHECKLIST.md` |
| 1 — Núcleo de BD | ✅ Desplegado y verificado en **Proyecto-tetobot** (Supabase) | `database/*.sql` |
| 2 — Frontend + UX | ✅ Desplegado y verificado en la URL pública | `web/` |
| 3 — QA y entregables académicos | ✅ Informe, E-R, capturas y SQL actualizados | `docs/informe-final.pdf` |
| 4 — Lambdas y Bot de Discord | ✅ Desplegado (Lambda + API Gateway + EventBridge) | `aws-lambdas/` |
| 5 — Cierre colaborativo | ⬜ Pendiente | Contributors en GitHub |

El contexto de la rúbrica está en [`docs/CONTEXTO_Y_RUBRICA.md`](docs/CONTEXTO_Y_RUBRICA.md), el checklist de preparación en [`docs/FASE_0_CHECKLIST.md`](docs/FASE_0_CHECKLIST.md), el producto en [`PRODUCT.md`](PRODUCT.md) y los riesgos/hoja de ruta en [`docs/SEGURIDAD_Y_FEATURES.md`](docs/SEGURIDAD_Y_FEATURES.md).

## Estructura del repositorio

```text
.
├── docs/                    # Informe final, diagrama E-R, capturas, contexto y checklist
├── database/                # schema/, transactions/, reports/, seeds/, security/, ENTREGA_FINAL_EXAMEN.sql
├── web/                     # Vite + React + Tailwind (public/_headers en Fase 2)
├── aws-lambdas/             # discord-bot-handler/ y notifier-cron/
├── .env.example             # Plantilla de variables (sin secretos reales)
├── .gitignore               # secretos, dependencias y artefactos
└── README.md
```

## Supabase (Proyecto-tetobot)

- URL: `https://hyeziwpioopnvtfeuqcj.supabase.co` (ref `hyeziwpioopnvtfeuqcj`).
- Migraciones aplicadas: esquema, RPC transaccional, 3 vistas, seed y endurecimiento de seguridad (`database/schema|transactions|reports|seeds|security`).
- **Auth:** Supabase Auth + Cloudflare Turnstile (CAPTCHA) en login/registro. RLS por usuario/grupo; anon demo conservado para la defensa.
- La anon/publishable key y la URL están en `secrets.txt` y `.env.local` (ignorados por git). La `service_role` key solo se usa en Lambdas (variables de entorno).
- La tabla preexistente `public.contador_remilia` se dejó intacta.

## Puesta en marcha

1. Copiar la plantilla de entorno y rellenarla **solo en local**:

   ```bash
   cp .env.example .env.local
   # o, si prefieres un archivo separado y ya ignorado: secrets.txt
   ```

2. Seguir la [`docs/FASE_0_CHECKLIST.md`](docs/FASE_0_CHECKLIST.md) para crear los proyectos en Supabase, Discord, Cloudflare Pages y AWS Learner Lab.
3. **Nunca** subir `.env.local`, `secrets.txt`, ni la `SUPABASE_SERVICE_ROLE_KEY` o el `BOT_TOKEN` al repositorio ni al frontend. El frontend usa únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

## Convención de co-autoría

El núcleo se construye de principio a fin y se dejan puntos de extensión etiquetados con `// EXTENSION_HOOK:` (React) y `# EXTENSION_HOOK:` (Python/SQL) en:

- `web/src/pages/Dashboard.jsx` → widget "Cápsula de Recuerdos".
- `web/src/pages/Reportes.jsx` → exportación CSV / filtros extra.
- `aws-lambdas/discord-bot-handler/lambda_function.py` → comando `/nota` o `/recuerdo`.
- `README.md` / `docs/` → documentación técnica y capturas finales.

Así el co-autor puede hacer su propio `git push` sin tocar la base ya probada.

## AWS / Discord (Fase 4)

- **Lambdas:** `discord-bot-handler` (interacciones slash) y `notifier-cron` (recordatorios diarios).
- **Endpoint:** `https://fz6mq71lml.execute-api.us-east-1.amazonaws.com` (API Gateway HTTP API).
- **Comandos:** `/saldos`, `/aportar`, `/retirar`, `/eventos`. Verificación Ed25519; modo demo con `DEFAULT_USUARIO_ID`.
- Detalle de despliegue y redeploy en [`docs/FASE_4_AWS.md`](docs/FASE_4_AWS.md).

## Entregables de la asignatura

1. **Vínculo:** <https://udonge-in-currencies-saves.pages.dev>
2. **Informe final:** [`docs/informe-final.pdf`](docs/informe-final.pdf) (fuente LaTeX: [`docs/informe-final.tex`](docs/informe-final.tex)). Contiene E-R, 8 registros, COMMIT/ROLLBACK y 3 reportes.
3. **Archivo SQL único:** [`database/ENTREGA_FINAL_EXAMEN.sql`](database/ENTREGA_FINAL_EXAMEN.sql) (creación + transacción + 3 JOIN).

Ver [`docs/CONTEXTO_Y_RUBRICA.md`](docs/CONTEXTO_Y_RUBRICA.md) para la rúbrica completa de 100 puntos.
