# -*- coding: utf-8 -*-
"""
Udonge in currencies saves — Bot de Discord (Lambda #1)
AWS Lambda + API Gateway HTTP API v2. Python 3.12, solo PyNaCl + urllib.request.

Variables de entorno requeridas:
  SUPABASE_URL              https://<ref>.supabase.co
  SUPABASE_SERVICE_ROLE_KEY  service_role (nunca la anon key)
  DISCORD_PUBLIC_KEY         Public Key del Developer Portal (hex)
  DEFAULT_USUARIO_ID         id_usuario que opera desde Discord (por defecto 1)
"""

import base64
import json
import os
import urllib.error
import urllib.request

from nacl.exceptions import BadSignatureError
from nacl.signing import VerifyKey

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
DISCORD_PUBLIC_KEY = os.environ["DISCORD_PUBLIC_KEY"]
DEFAULT_USUARIO = int(os.environ.get("DEFAULT_USUARIO_ID", "1"))


def _money(v):
    return f"${float(v or 0):,.2f}"


def _barra(pct):
    pct = max(0, min(100, float(pct or 0)))
    llenos = round(pct / 10)
    return "[" + "█" * llenos + "░" * (10 - llenos) + f"] {pct:.0f}%"


def _supabase(method, path, body=None):
    url = SUPABASE_URL + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("apikey", SUPABASE_KEY)
    req.add_header("Authorization", "Bearer " + SUPABASE_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("Prefer", "return=representation")
    try:
        with urllib.request.urlopen(req) as res:
            raw = res.read()
            return res.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"message": raw.decode("utf-8", "replace")}


def _embed(title, description, color=0x5BCEFA, fields=None, footer="Udonge in currencies saves"):
    e = {"title": title, "description": description, "color": color}
    if fields:
        e["fields"] = fields
    if footer:
        e["footer"] = {"text": footer}
    return e


def _opciones(command):
    return {o["name"]: o["value"] for o in (command.get("data", {}).get("options") or [])}


def _verificar_firma(headers, body):
    sig = headers.get("x-signature-ed25519") or headers.get("X-Signature-Ed25519")
    ts = headers.get("x-signature-timestamp") or headers.get("X-Signature-Timestamp")
    if not sig or not ts:
        return False
    try:
        VerifyKey(bytes.fromhex(DISCORD_PUBLIC_KEY)).verify((ts + body).encode(), bytes.fromhex(sig))
        return True
    except (BadSignatureError, ValueError):
        return False


def cmd_saldos():
    status, data = _supabase("GET", "/rest/v1/vw_reporte_consolidado_saldos?select=*")
    if status != 200:
        raise RuntimeError(data.get("message", "Error consultando saldos"))
    if not data:
        return {"type": 4, "data": {"content": "Aún no hay cofres registrados."}}
    lineas = []
    for r in data:
        lineas.append(
            f"**{r['nombre']}** — personal {_money(r['saldo_personal'])} · "
            f"compartido {_money(r['saldo_compartido'])} · total {_money(r['total_combinado'])}"
        )
    return {"type": 4, "data": {"embeds": [_embed("🏦 Saldos del santuario", "\n".join(lineas))] }}


def cmd_aportar(opts):
    cuenta_id = int(opts["cuenta_id"])
    monto = float(opts["monto"])
    concepto = opts.get("concepto", "Aporte desde Discord")
    evento_id = opts.get("evento_id")
    payload = {
        "p_id_cuenta": cuenta_id,
        "p_id_usuario": DEFAULT_USUARIO,
        "p_id_evento": evento_id,
        "p_tipo": "APORTE",
        "p_monto": monto,
        "p_concepto": concepto,
    }
    status, data = _supabase("POST", "/rest/v1/rpc/registrar_movimiento_ahorro", payload)
    if status not in (200, 201):
        raise RuntimeError(data.get("message", "No se pudo registrar el aporte"))
    desc = f"{concepto}\nNuevo saldo: **{_money(data['nuevo_saldo'])}**"
    if data.get("estado_evento") == "COMPLETADO":
        desc += "\n🎯 ¡Meta completada!"
    return {"type": 4, "data": {"embeds": [_embed("🎉 ¡Aporte registrado!", desc, color=0x5BCEFA)]}}


def cmd_retirar(opts):
    cuenta_id = int(opts["cuenta_id"])
    monto = float(opts["monto"])
    concepto = opts.get("concepto", "Retiro desde Discord")
    payload = {
        "p_id_cuenta": cuenta_id,
        "p_id_usuario": DEFAULT_USUARIO,
        "p_id_evento": None,
        "p_tipo": "RETIRO",
        "p_monto": monto,
        "p_concepto": concepto,
    }
    status, data = _supabase("POST", "/rest/v1/rpc/registrar_movimiento_ahorro", payload)
    if status not in (200, 201):
        msg = data.get("message", "No se pudo realizar el retiro")
        if "Saldo insuficiente" in msg:
            return {"type": 4, "data": {"embeds": [_embed("🛡️ Retiro protegido", "Saldo insuficiente en este cofre. No se descontó nada.", color=0xF5A9B8)]}}
        raise RuntimeError(msg)
    desc = f"{concepto}\nNuevo saldo: **{_money(data['nuevo_saldo'])}**"
    return {"type": 4, "data": {"embeds": [_embed("💸 Retiro registrado", desc, color=0xF5A9B8)]}}


def cmd_eventos():
    status, data = _supabase("GET", "/rest/v1/vw_reporte_progreso_eventos?select=*&order=fecha_evento.asc")
    if status != 200:
        raise RuntimeError(data.get("message", "Error consultando eventos"))
    if not data:
        return {"type": 4, "data": {"content": "Aún no hay metas registradas."}}
    lineas = []
    for e in data:
        tentativa = " (fecha tentativa)" if e.get("es_fecha_tentativa") else ""
        lineas.append(
            f"**{e['titulo']}**{tentativa}\n"
            f"{_barra(e['porcentaje_avance'])}\n"
            f"Faltan {_money(e['monto_faltante'])} · ritmo {_money(e['ahorro_sugerido_semanal'])}/semana · {e['dias_restantes']} días"
        )
    return {"type": 4, "data": {"embeds": [_embed("🎯 Metas y viajes", "\n\n".join(lineas))] }}


def lambda_handler(event, context):
    headers = event.get("headers") or {}
    body = event.get("body") or ""
    if event.get("isBase64Encoded"):
        body = base64.b64decode(body).decode("utf-8")

    if not _verificar_firma(headers, body):
        return {"statusCode": 401, "body": "invalid signature"}

    try:
        payload = json.loads(body) if body else {}
    except json.JSONDecodeError:
        return {"statusCode": 400, "body": "invalid json"}

    tipo = payload.get("type")
    if tipo == 1:  # PING
        return {"statusCode": 200, "headers": {"Content-Type": "application/json"}, "body": json.dumps({"type": 1})}

    if tipo == 2:  # APPLICATION_COMMAND
        nombre = payload.get("data", {}).get("name")
        opts = _opciones(payload)
        try:
            if nombre == "saldos":
                resp = cmd_saldos()
            elif nombre == "aportar":
                resp = cmd_aportar(opts)
            elif nombre == "retirar":
                resp = cmd_retirar(opts)
            elif nombre == "eventos":
                resp = cmd_eventos()
            else:
                resp = {"type": 4, "data": {"content": "Comando no reconocido."}}
        except Exception as exc:  # noqa: BLE001
            resp = {"type": 4, "data": {"embeds": [_embed("⚠️ Error", str(exc), color=0xB0303A)], "flags": 64}}
        return {"statusCode": 200, "headers": {"Content-Type": "application/json"}, "body": json.dumps(resp)}

    return {"statusCode": 400, "body": "unsupported interaction type"}


# EXTENSION_HOOK: Añadir comando /nota o /recuerdo
# 1. Registrarlo en register_commands.py (opción 'nota' con 'mensaje' requerido).
# 2. Añadir aquí: elif nombre == 'nota': return cmd_nota(opts)
# 3. Implementar cmd_nota(opts) que inserte en recordatorios_y_notas:
#       POST /rest/v1/recordatorios_y_notas
#       {"id_usuario": DEFAULT_USUARIO, "mensaje": opts['mensaje'], "notificado": false}
# 4. Responder con un Embed celebratorio confirmando el guardado.
