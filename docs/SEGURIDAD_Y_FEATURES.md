# Seguridad y features a producir

Documento vivo de los riesgos conocidos y las mejoras pendientes para llevar *Udonge in currencies saves* de demo de asignatura a producto de producción real. No bloquea la defensa ni el portafolio; sirve como hoja de ruta.

## 1. Lo que ya está protegido

- **Credenciales:** `service_role`, `BOT_TOKEN` y secrets viven en `secrets.txt` / variables de entorno de AWS Lambda; nunca en el repo ni en el frontend. Solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (públicas por diseño) llegan al navegador.
- **RLS por usuario:** las 8 tablas tienen RLS activada. Un usuario autenticado solo ve sus cofres y los grupos a los que pertenece; el anon (modo demo) mantiene acceso abierto para la defensa.
- **RPC atómica:** `registrar_movimiento_ahorro` valida monto > 0, bloquea la fila con `FOR UPDATE` y hace rollback automático ante saldo insuficiente o meta inválida.
- **CAPTCHA:** Cloudflare Turnstile en Supabase Auth (anti fuerza bruta).
- **Bot:** verificación Ed25519 de cada interacción de Discord; endpoint sin firma → 401.
- **Seguridad edge:** `_headers` con `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- **Tabla preexistente:** `public.contador_remilia` se dejó intacta (no se modificó ni se tocó su RLS).

## 2. Riesgos conocidos (modo demo)

| Riesgo | Impacto | Mitigación actual | Mitigación de producción |
|---|---|---|---|
| El bot usa `DEFAULT_USUARIO_ID` para todos los comandos | Cualquiera en el canal puede mover dinero de cualquier cofre con un `cuenta_id` mal puesto | Canal privado de la pareja; documentado como modo demo | Mapear `discord_user_id` → `usuarios.id_usuario` en la Lambda y validar propiedad en la RPC |
| Modo demo con anon key | La web muestra datos de ejemplo a cualquier visitante | Aceptado para portafolio y defensa | Activar Cloudflare Access (One-time PIN) o forzar login |
| Políticas RLS `USING (true)` para `anon` | Cualquier poseedor de la anon key lee/escribe las tablas | La anon key es pública por diseño; los datos son de ejemplo | Revocar grants directos a `anon` sobre tablas financieras en producción |
| Contraseñas de demo (`Udonge2026!`, `Aether2026!`) | Predecibles | Solo para la defensa; documentadas en `secrets.txt` (ignorado por git) | Cada usuario elige la suya al registrarse |
| Notifier cron sin control de duplicados por canal | Podría enviar varios Embeds si se re-dispara | Marca `notificado = true` tras enviar | Añadir idempotencia por `id_nota`/fecha |

## 3. Features a producir (hoja de ruta)

### Fase 5 — Co-autoría (pendiente del esposo)
- Comando `/nota` o `/recuerdo` en Discord sobre `recordatorios_y_notas`.
- Widget "Cápsula de Recuerdos" en el Dashboard.
- Botón "Exportar reporte a CSV" en `Reportes.jsx`.
- Documentación técnica y diagrama de arquitectura en `README.md` + `docs/`.

### Seguridad de producción (recomendado antes de uso real)
- Mapeo Discord ↔ Supabase (`discord_id` en `usuarios`) y validación de propiedad en la RPC.
- Activar Cloudflare Access (One-time PIN o Google/GitHub) para bloquear el sitio por correo.
- Desactivar el modo demo (`acceso_demo_anon`) y obligar login en Supabase.
- Revocar grants directos a `anon` sobre `movimientos_dinero` y `cuentas_ahorro`.
- Activar 2FA en Supabase Auth (opcional, añade fricción).

### Mejoras de producto (nice to have)
- Registro con confirmación por correo (ya soportado; desactivar confirmación solo para demo).
- Invitaciones a grupo por correo en vez de compartir `cuenta_id`.
- Límites diarios de retiro y alertas de saldo bajo.
- Exportación PDF del informe desde la web.
- Tests E2E (Playwright) sobre el flujo de transacción.

## 4. Checklist rápido de producción

- [ ] Cloudflare Access activado (o demo mode desactivado).
- [ ] CAPTCHA de Supabase Auth configurado con la site key correcta.
- [ ] `service_role` y `BOT_TOKEN` solo en variables de entorno (nunca en el repo).
- [ ] RLS sin `USING (true)` para `authenticated`.
- [ ] Bot de Discord restringido a canal/rol de la pareja.
- [ ] Mapeo Discord ↔ Supabase implementado.
- [ ] `DEFAULT_USUARIO_ID` eliminado (cada comando usa el usuario real).
- [ ] Backups de Supabase activados.

## 5. Archivos relevantes

- `database/06_auth_produccion.sql` — endurecimiento de producción.
- `aws-lambdas/discord-bot-handler/lambda_function.py` — bloque `EXTENSION_HOOK` para `/nota`.
- `web/src/pages/Dashboard.jsx` — `EXTENSION_HOOK` para Cápsula de Recuerdos.
- `web/src/pages/Reportes.jsx` — `EXTENSION_HOOK` para exportar CSV.
- `docs/GUIA_COAUTORIA.md` — guía para el co-autor.