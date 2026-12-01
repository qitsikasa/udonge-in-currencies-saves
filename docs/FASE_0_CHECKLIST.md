# ✅ Fase 0 — Preparación del entorno

**Objetivo:** dejar el entorno y el repositorio listos antes de escribir SQL, React o Lambdas.

## Estado actual

| # | Tarea | Estado |
|---|---|---|
| 1 | Estructura local del repo (`docs/`, `database/`, `web/`, `aws-lambdas/`) | ✅ Hecho |
| 2 | `git init` + `.gitignore` + `.env.example` + `README.md` | ✅ Hecho |
| 3 | Repositorio remoto en GitHub (y primer `git push`) | ✅ Hecho: <https://github.com/qitsikasa/udonge-in-currencies-saves> |
| 4 | Proyecto gratuito en **Supabase** y guardar llaves | ✅ Hecho: Proyecto-tetobot (`hyeziwpioopnvtfeuqcj`) |
| 5 | Aplicación en **Discord Developer Portal** y guardar credenciales | ✅ Hecho: credenciales en `secrets.txt` |
| 6 | Acceso verificado a **Cloudflare** y app desplegada | ✅ Hecho: <https://udonge-saves-app.qiqimiuwu.workers.dev> |
| 7 | Acceso verificado a **AWS Academy Learner Lab** | ⬜ Pendiente (requiere cuenta) |

---

## 3. Repositorio GitHub ✅

Creado con `gh` (cuenta `qitsikasa`), público y con el commit inicial subido:

**<https://github.com/qitsikasa/udonge-in-currencies-saves>**

> Nombre del proyecto: **Udonge in currencies saves** (nombre del sistema/atmósfera: *Cofre Frontera*). Para renombrarlo más tarde: `gh repo rename NUEVO_NOMBRE`.

> Recomendación: repositorio **público** para que el vínculo sirva también como portafolio. El contenido sensible vive en `secrets.txt` / `.env.local`, ambos ignorados por git.

## 4. Supabase ✅

Proyecto asignado: **Proyecto-tetobot** (`hyeziwpioopnvtfeuqcj`). Se trabajó por MCP y las llaves públicas quedaron en `secrets.txt` / `.env.local`. La `service_role` key se copiará manualmente del dashboard cuando se necesite en AWS Lambda.

<details>
<summary>Pasos originales (por si se crea otro proyecto)</summary>

1. Entrar a <https://database.new> e iniciar sesión.
2. Crear proyecto (plan Free), región cercana y contraseña de BD guardada en `secrets.txt`.
3. En **Project Settings → API** copiar:
   - `SUPABASE_URL` (Project URL)
   - `SUPABASE_ANON_KEY` (anon / public)
   - `SUPABASE_SERVICE_ROLE_KEY` (service_role → **solo** backend/Lambda)
4. En **Project Settings → Database → Connection string** guardar la URI (opcional, para psql local).
5. Rellenar `.env.local` con esos valores y verificar que `git status` no lo muestre.

</details>

## 5. Discord Developer Portal

1. <https://discord.com/developers/applications> → **New Application** (nombre: *Cofre Frontera*).
2. Nombre de la aplicación: **Udonge in currencies saves**.
3. **General Information:** copiar `APPLICATION_ID` y `PUBLIC_KEY`.
4. **Bot → Add Bot → Reset Token:** copiar `BOT_TOKEN` a `secrets.txt`.
5. **(Opcional, Fase 4)** Bot → **Privileged Gateway Intents** solo si se necesitan; para Slash Commands no son obligatorios.
6. La *Interactions Endpoint URL* se configurará al finalizar la Fase 4 con la URL de API Gateway.

## 6. Cloudflare Pages

1. <https://dash.cloudflare.com> → **Workers & Pages → Create → Pages → Connect to Git**.
2. Autorizar el repo de GitHub; build preset **Vite** (`npm run build`, salida `dist`).
3. Añadir las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el panel de Cloudflare.
4. Verificar que el proyecto aparece en el dashboard (el dominio `*.pages.dev` se obtendrá al primer despliegue de la Fase 2).

## 7. AWS Academy Learner Lab

1. <https://awsacademy.instructure.com> → **Learner Lab → Start Lab** (esperar a que el semáforo esté verde).
2. **AWS Details → Show** → copiar `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SESSION_TOKEN` a `secrets.txt`.
3. Confirmar acceso a **Lambda**, **API Gateway** e **EventBridge Scheduler** desde la consola del lab.
4. Nota: el lab caduca; las credenciales se renuevan al reiniciarlo.

---

## Cierre de la Fase 0

La Fase 0 se considera completa cuando:

- [x] Existe la estructura de carpetas y el repo local con `.gitignore`.
- [x] El repo remoto existe y el primer commit está subido.
- [x] `.env.local` / `secrets.txt` contienen la URL y llaves públicas de Supabase y **no** están versionados (la `service_role` sigue pendiente).
- [ ] Los 4 accesos (Supabase ✅, Discord ✅, Cloudflare ✅, AWS Lab ⬜) están verificados.

> La Fase 0 queda incompleta únicamente en AWS Lab (Fase 4). Las Fases 1 y 2 ya están desplegadas y verificadas.

Después se pasa a la **Fase 1** con el Prompt Agente 1 (DBA) para generar los 4 scripts SQL.
