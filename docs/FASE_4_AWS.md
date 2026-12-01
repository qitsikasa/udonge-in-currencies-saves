# Fase 4 — AWS Lambda y Bot de Discord (checklist)

**Estado:** código listo en `aws-lambdas/`; despliegue probado y funcionando.

## Lo que ya está desplegado

- Lambda `discord-bot-handler` (Python 3.12, PyNaCl) con verificación Ed25519 y comandos `/saldos`, `/aportar`, `/retirar`, `/eventos`.
- Lambda `notifier-cron` con recordatorios diarios hacia el webhook de Discord.
- API Gateway HTTP API: `https://fz6mq71lml.execute-api.us-east-1.amazonaws.com`
- EventBridge Scheduler: `udonge-notifier-daily` (cron diario 09:00 UTC).
- Slash commands registrados en Discord (app `1450977718132019210`).

## Si el lab se reinicia

1. Abre el lab → *Start Lab* → copia `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SESSION_TOKEN` de *AWS Details → Show*.
2. En la terminal del lab (o en tu máquina con AWS CLI instalado):
   ```bash
   export AWS_ACCESS_KEY_ID="..."
   export AWS_SECRET_ACCESS_KEY="..."
   export AWS_SESSION_TOKEN="..."
   export AWS_REGION="us-east-1"
   export SUPABASE_URL="https://hyeziwpioopnvtfeuqcj.supabase.co"
   export SUPABASE_SERVICE_ROLE_KEY="sb_secret_..."
   export DISCORD_PUBLIC_KEY="df032429577d9fc135b5afe8395e47fd7a364f0c9aa88fa34597a4d7cdad4cb7"
   export DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..."
   export DEFAULT_USUARIO_ID="1"
   cd aws-lambdas && bash deploy-aws.sh
   ```
3. El script actualiza el código de las Lambdas, el API Gateway y el schedule.
4. La *Interactions Endpoint URL* en Discord ya está configurada; no hace falta tocarla salvo que cambie el API ID.

## Variables de entorno de las Lambdas (referencia)

| Lambda | Variables |
|---|---|
| `discord-bot-handler` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DISCORD_PUBLIC_KEY`, `DEFAULT_USUARIO_ID` |
| `notifier-cron` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DISCORD_WEBHOOK_URL` |

## Comandos de Discord

- `/saldos` — saldos personales, compartidos y total por persona.
- `/aportar cuenta_id monto concepto [evento_id]` — aporte atómico con Embed celebratorio.
- `/retirar cuenta_id monto concepto` — retiro con rollback ante saldo insuficiente.
- `/eventos` — metas próximas con barra de progreso y ritmo semanal.

## EXTENSION_HOOK

`aws-lambdas/discord-bot-handler/lambda_function.py` deja un bloque listo para añadir `/nota` o `/recuerdo` sobre `recordatorios_y_notas`.

## Notas de seguridad

- La clave privada RSA y la URL de federación de AWS **no** se usan ni se guardan en el repo.
- Solo se usan las credenciales temporales del lab, que caducan con la sesión.
- `BOT_TOKEN` y `service_role` viven en `secrets.txt` (ignorado por git) y en las variables de entorno de la Lambda.
