#!/usr/bin/env python3
"""Registra los Slash Commands del bot en Discord. Ejecutar una sola vez."""
import json
import os
import urllib.request

APPLICATION_ID = os.environ["APPLICATION_ID"]
BOT_TOKEN = os.environ["BOT_TOKEN"]

COMMANDS = [
    {
        "name": "saldos",
        "description": "Muestra los saldos personales, compartidos y el total combinado",
        "type": 1,
    },
    {
        "name": "aportar",
        "description": "Registra un aporte en un cofre (transacción atómica)",
        "type": 1,
        "options": [
            {"name": "cuenta_id", "description": "ID del cofre", "type": 4, "required": True},
            {"name": "monto", "description": "Monto a aportar", "type": 10, "required": True},
            {"name": "concepto", "description": "Concepto del aporte", "type": 3, "required": True},
            {"name": "evento_id", "description": "ID de la meta (opcional)", "type": 4, "required": False},
        ],
    },
    {
        "name": "retirar",
        "description": "Retira dinero de un cofre (rollback si el saldo no alcanza)",
        "type": 1,
        "options": [
            {"name": "cuenta_id", "description": "ID del cofre", "type": 4, "required": True},
            {"name": "monto", "description": "Monto a retirar", "type": 10, "required": True},
            {"name": "concepto", "description": "Concepto del retiro", "type": 3, "required": True},
        ],
    },
    {
        "name": "eventos",
        "description": "Lista las metas próximas con progreso y ritmo sugerido",
        "type": 1,
    },
    # EXTENSION_HOOK: añadir aquí el comando 'nota' (type 1, option 'mensaje' type 3 required)
]

req = urllib.request.Request(
    f"https://discord.com/api/v10/applications/{APPLICATION_ID}/commands",
    data=json.dumps(COMMANDS).encode(),
    method="PUT",
)
req.add_header("Authorization", f"Bot {BOT_TOKEN}")
req.add_header("Content-Type", "application/json")
req.add_header("User-Agent", "UdongeBot/1.0 (https://github.com/qitsikasa/udonge-in-currencies-saves)")

with urllib.request.urlopen(req) as res:
    print(res.status, res.read().decode())
print("Comandos registrados.")
