#!/usr/bin/env bash
# Despliegue de las Lambdas en AWS Academy Learner Lab.
# Ejecutar desde la terminal del lab, con las credenciales ya exportadas:
#   export AWS_ACCESS_KEY_ID=...
#   export AWS_SECRET_ACCESS_KEY=...
#   export AWS_SESSION_TOKEN=...
#   export AWS_REGION=us-east-1
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
REGION="${AWS_REGION:-us-east-1}"
ROLE_ARN="arn:aws:iam::${ACCOUNT_ID}:role/LabRole"

echo "Cuenta: $ACCOUNT_ID  Región: $REGION"

# --- Variables de entorno de las Lambdas (rellenar antes de ejecutar) ---
SUPABASE_URL="${SUPABASE_URL:?falta SUPABASE_URL}"
SUPABASE_SERVICE_ROLE_KEY="${SUPABASE_SERVICE_ROLE_KEY:?falta SUPABASE_SERVICE_ROLE_KEY}"
DISCORD_PUBLIC_KEY="${DISCORD_PUBLIC_KEY:?falta DISCORD_PUBLIC_KEY}"
DEFAULT_USUARIO_ID="${DEFAULT_USUARIO_ID:-1}"
DISCORD_WEBHOOK_URL="${DISCORD_WEBHOOK_URL:?falta DISCORD_WEBHOOK_URL}"

ENV_BOT="Variables={SUPABASE_URL=$SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY,DISCORD_PUBLIC_KEY=$DISCORD_PUBLIC_KEY,DEFAULT_USUARIO_ID=$DEFAULT_USUARIO_ID}"
ENV_CRON="Variables={SUPABASE_URL=$SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY,DISCORD_WEBHOOK_URL=$DISCORD_WEBHOOK_URL}"

# --- Empaquetar ---
cd "$ROOT/discord-bot-handler"
zip -q -r /tmp/discord-bot-handler.zip lambda_function.py
cd "$ROOT/notifier-cron"
zip -q -r /tmp/notifier-cron.zip lambda_function.py

# --- Crear o actualizar las funciones ---
create_or_update() {
  local name=$1 zip=$2 env=$3
  if aws lambda get-function --function-name "$name" --region "$REGION" >/dev/null 2>&1; then
    aws lambda update-function-code --function-name "$name" --zip-file "fileb://$zip" --region "$REGION" >/dev/null
    aws lambda update-function-configuration --function-name "$name" --environment "$env" --region "$REGION" >/dev/null
  else
    aws lambda create-function --function-name "$name" --runtime python3.12 \
      --handler lambda_function.lambda_handler --role "$ROLE_ARN" \
      --zip-file "fileb://$zip" --environment "$env" --region "$REGION" \
      --timeout 10 --memory-size 256 >/dev/null
  fi
  echo "  $name listo"
}

echo "Desplegando Lambdas..."
create_or_update discord-bot-handler /tmp/discord-bot-handler.zip "$ENV_BOT"
create_or_update notifier-cron /tmp/notifier-cron.zip "$ENV_CRON"

# --- API Gateway HTTP API para el bot ---
API_ID="$(aws apigatewayv2 get-apis --region "$REGION" --query "Items[?Name=='udonge-discord-bot'].ApiId | [0]" --output text)"
if [ "$API_ID" = "None" ] || [ -z "$API_ID" ]; then
  API_ID="$(aws apigatewayv2 create-api --name udonge-discord-bot --protocol-type HTTP \
    --target "arn:aws:lambda:$REGION:$ACCOUNT_ID:function:discord-bot-handler" \
    --integration-type AWS_PROXY --region "$REGION" --query ApiId --output text)"
  echo "  API creada: $API_ID"
else
  echo "  API existente: $API_ID"
fi
ENDPOINT="https://${API_ID}.execute-api.${REGION}.amazonaws.com"
echo ""
echo "Interactions Endpoint URL para el Developer Portal de Discord:"
echo "  $ENDPOINT"
echo ""
echo "Configúralo en Discord -> General Information -> Interactions Endpoint URL."

# --- EventBridge Scheduler diario para el cron ---
aws scheduler create-schedule --name udonge-notifier-daily \
  --schedule-expression 'cron(0 9 * * ? *)' \
  --flexible-time-window '{"Mode":"OFF"}' \
  --target "{\"Arn\":\"arn:aws:lambda:$REGION:$ACCOUNT_ID:function:notifier-cron\",\"RoleArn\":\"$ROLE_ARN\"}" \
  --region "$REGION" 2>/dev/null || echo "  (schedule ya existe o falta permiso; revisar en consola)"

echo "Despliegue terminado."
