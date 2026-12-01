# web/ — Frontend (Fase 2)

Vite + React + Tailwind CSS + `@supabase/supabase-js`. Sin backend intermedio: conexión directa a Supabase con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

Estructura prevista:

```text
web/
├── public/
│   └── _headers        # X-Frame-Options, nosniff, Referrer-Policy (Cloudflare Pages)
└── src/
    ├── components/     # DataTable.jsx, ModalForm.jsx, Header.jsx
    └── pages/          # Dashboard.jsx, Movimientos.jsx, EventosMetas.jsx, Reportes.jsx
```

## Despliegue

URL pública: **<https://udonge-in-currencies-saves.pages.dev>**

- Build: `npm install && npm run build` → `dist/`; `dist-pages.zip` es el artefacto subido a Cloudflare Pages (incluye `_redirects` para SPA). `dist.zip` es el artefacto del despliegue anterior en Workers.
- En Pages, `_redirects` con `/* /index.html 200` gestiona las rutas de React. En Workers se usa *Not found handling = single-page-application* en vez de `_redirects`.
- `_headers` (security headers) y `favicon.svg` se sirven desde `public/`.
- Variables en local: `web/.env.local` (ignorado por git). En Cloudflare, si se migra a connect-to-Git, configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el panel del proyecto.

## Puntos de atención UX

- Header con selector de **Usuario Activo** (`localStorage`) y selector de atmósfera (**Frontera Teyvat–Gensokyo** vs **Minimalista**).
- Dashboard con 3 cofres + total consolidado y chips rápidos `+10`, `+20`, `+50`.
- `Movimientos.jsx`: `+ Añadir Ahorro` / `- Retirar Dinero` vía `supabase.rpc('registrar_movimiento_ahorro', …)`, con prevención de doble clic y banners de COMMIT/ROLLBACK.
- `EventosMetas.jsx`: badge Fecha Fija/Tentativa, barra de progreso y ritmo de ahorro semanal.
- CRUD reutilizable para las 8 tablas y 3 pantallas de reportes.

> EXTENSION_HOOK: `web/src/pages/Dashboard.jsx` (Cápsula de Recuerdos) y `web/src/pages/Reportes.jsx` (exportar CSV).
