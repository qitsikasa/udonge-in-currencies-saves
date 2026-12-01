# Guía rápida para el aporte del co-autor (Fase 5)

El núcleo ya está probado y desplegado. Los puntos de extensión quedan marcados con `EXTENSION_HOOK` y el co-autor puede hacer su propio `git push` sin tocar la base.

## 1. Clonar y preparar

```bash
git clone https://github.com/qitsikasa/udonge-in-currencies-saves.git
cd udonge-in-currencies-saves
cp .env.example .env.local   # rellenar con las llaves de Supabase
cd web && npm install && npm run dev
```

## 2. Tareas autocontenidas (elige 1 o 2)

| Tarea | Archivo | Hook |
|---|---|---|
| Comando `/nota` o `/recuerdo` en Discord | `aws-lambdas/discord-bot-handler/lambda_function.py` | `# EXTENSION_HOOK: Añadir comando /nota o /recuerdo` |
| Widget "Cápsula de Recuerdos" en el Dashboard | `web/src/pages/Dashboard.jsx` | `// EXTENSION_HOOK: widget Cápsula de Recuerdos` |
| Botón "Exportar reporte a CSV" | `web/src/pages/Reportes.jsx` | `// EXTENSION_HOOK: exportar CSV` |
| Documentación y diagrama de arquitectura | `README.md` + `docs/` | `// EXTENSION_HOOK: documentación` |

## 3. Reglas para no romper la base

- No modificar `database/*.sql` ni la RPC `registrar_movimiento_ahorro`.
- No tocar la tabla preexistente `public.contador_remilia`.
- Las mejoras se añaden al final de cada archivo, bajo el hook, sin reescribir el núcleo.
- Hacer `git push` desde la cuenta propia para figurar en Contributors.

## 4. Verificación antes del push

```bash
cd web && npm run build
```

Si compila sin errores, el push es seguro. La URL pública se actualiza automáticamente al hacer merge/push al repositorio conectado.
