# aws-lambdas/ — Serverless y Bot de Discord (Fase 4)

Python 3.12 ligero: `PyNaCl` + `urllib.request` nativo, fuera de VPC para cold start rápido.

```text
aws-lambdas/
├── discord-bot-handler/
│   ├── lambda_function.py   # Firma Ed25519, PING, /saldos, /aportar, /retirar, /eventos
│   ├── register_commands.py # Registro de Slash Commands vía API de Discord
│   └── requirements.txt     # PyNaCl
└── notifier-cron/
    └── lambda_function.py   # EventBridge diario → Embed vía Discord Webhook
```

- Lambda #1 detrás de **API Gateway HTTP API v2**; la URL se registra en el Developer Portal como *Interactions Endpoint URL*.
- Las Lambdas usan `SUPABASE_SERVICE_ROLE_KEY` (nunca el anon key ni el bot token en el frontend).
- Recordatorios: eventos pendientes a ≤ 15 días y notas con `notificado = false`; al notificar se marca `notificado = true`.

> EXTENSION_HOOK: `discord-bot-handler/lambda_function.py` → comando `/nota` o `/recuerdo` sobre `recordatorios_y_notas`.
