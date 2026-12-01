# -*- coding: utf-8 -*-
"""
Udonge in currencies saves — Lambda #2 (cron)
Disparada por Amazon EventBridge Scheduler (diaria). Revisa eventos pendientes
a <= 15 días y recordatorios no notificados; envía un Embed a Discord Webhook.
"""

import datetime
import json
import os
import urllib.request

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
WEBHOOK_URL = os.environ["DISCORD_WEBHOOK_URL"]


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


def _webhook(embed):
    data = json.dumps({"embeds": [embed]}).encode()
    req = urllib.request.Request(WEBHOOK_URL, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "UdongeBot/1.0 (https://github.com/qitsikasa/udonge-in-currencies-saves)")
    with urllib.request.urlopen(req):
        pass


def lambda_handler(event, context):
    hoy = datetime.date.today()
    limite = hoy + datetime.timedelta(days=15)

    # Eventos pendientes próximos
    status, eventos = _supabase(
        "GET",
        f"/rest/v1/vw_reporte_progreso_eventos?select=*&estado=eq.PENDIENTE&fecha_evento=lte.{limite.isoformat()}&order=fecha_evento.asc",
    )
    if status == 200 and eventos:
        for e in eventos:
            _webhook({
                "title": f"📅 Próxima meta: {e['titulo']}",
                "description": (
                    f"Fecha: {e['fecha_evento']}{' (tentativa)' if e['es_fecha_tentativa'] else ''}\n"
                    f"Acumulado: ${float(e['monto_acumulado']):,.2f} de ${float(e['monto_objetivo']):,.2f}\n"
                    f"Faltan: ${float(e['monto_faltante']):,.2f} · ritmo sugerido ${float(e['ahorro_sugerido_semanal']):,.2f}/semana"
                ),
                "color": 0xF5A9B8,
                "footer": {"text": "Udonge in currencies saves"},
            })

    # Recordatorios no notificados
    status, notas = _supabase("GET", "/rest/v1/recordatorios_y_notas?select=*&notificado=eq.false")
    if status == 200 and notas:
        for n in notas:
            _webhook({
                "title": "📝 Recordatorio",
                "description": n["mensaje"],
                "color": 0x5BCEFA,
                "footer": {"text": "Udonge in currencies saves"},
            })
            _supabase("PATCH", f"/rest/v1/recordatorios_y_notas?id_nota=eq.{n['id_nota']}", {"notificado": True})

    return {"statusCode": 200, "body": "ok"}
