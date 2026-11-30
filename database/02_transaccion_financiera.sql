-- ============================================================================
-- Udonge in currencies saves — Cofre Frontera
-- 02_transaccion_financiera.sql
-- RPC atómica sobre la tabla financiera movimientos_dinero.
-- PostgreSQL 15+ / Supabase
-- ============================================================================
--
-- Modelo transaccional: cada llamada a la RPC es una transacción. Si cualquier
-- validación falla (monto inválido, saldo insuficiente, meta inexistente),
-- PostgreSQL lanza RAISE EXCEPTION y revierte TODOS los cambios (ROLLBACK):
-- no queda movimiento huérfano, el saldo no se altera y la meta no se toca.
-- El bloqueo SELECT ... FOR UPDATE evita condiciones de carrera entre dos
-- aportes/retiros simultáneos sobre el mismo cofre.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.registrar_movimiento_ahorro(
    p_id_cuenta  INT,
    p_id_usuario INT,
    p_id_evento  INT,
    p_tipo       VARCHAR,
    p_monto      NUMERIC,
    p_concepto   TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_tipo             VARCHAR(10);
    v_delta            NUMERIC(12,2);
    v_saldo_actual     NUMERIC(12,2);
    v_nuevo_saldo      NUMERIC(12,2);
    v_id_movimiento    INT;
    v_acumulado        NUMERIC(12,2);
    v_objetivo         NUMERIC(12,2);
    v_nuevo_acumulado  NUMERIC(12,2);
    v_estado_evento    VARCHAR(20);
    v_mensaje          TEXT;
BEGIN
    -- -------- Validaciones de entrada (antes de bloquear filas) --------
    v_tipo := UPPER(BTRIM(COALESCE(p_tipo, '')));

    IF p_monto IS NULL OR p_monto <= 0 THEN
        RAISE EXCEPTION 'El monto debe ser mayor a 0';
    END IF;

    IF v_tipo NOT IN ('APORTE', 'RETIRO') THEN
        RAISE EXCEPTION 'Tipo de movimiento inválido: use APORTE o RETIRO';
    END IF;

    IF p_concepto IS NULL OR BTRIM(p_concepto) = '' THEN
        RAISE EXCEPTION 'El concepto del movimiento es obligatorio';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM usuarios WHERE id_usuario = p_id_usuario) THEN
        RAISE EXCEPTION 'Usuario no encontrado';
    END IF;

    v_delta := CASE WHEN v_tipo = 'APORTE' THEN p_monto ELSE -p_monto END;

    -- -------- Bloqueo de la cuenta (evita condiciones de carrera) --------
    SELECT saldo_actual
      INTO v_saldo_actual
      FROM cuentas_ahorro
     WHERE id_cuenta = p_id_cuenta
       AND estado = 'ACTIVA'
       FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cuenta no encontrada o inactiva';
    END IF;

    IF v_tipo = 'RETIRO' AND v_saldo_actual < p_monto THEN
        RAISE EXCEPTION 'Saldo insuficiente para realizar el retiro';
    END IF;

    v_nuevo_saldo := v_saldo_actual + v_delta;

    -- -------- Validación y bloqueo de la meta (si aplica) --------
    IF p_id_evento IS NOT NULL THEN

        IF NOT EXISTS (SELECT 1 FROM eventos_y_metas WHERE id_evento = p_id_evento) THEN
            RAISE EXCEPTION 'La meta indicada no existe';
        END IF;

        SELECT monto_acumulado, monto_objetivo
          INTO v_acumulado, v_objetivo
          FROM eventos_y_metas
         WHERE id_evento = p_id_evento
           AND id_cuenta = p_id_cuenta
           FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'La meta no pertenece a la cuenta indicada';
        END IF;

        v_nuevo_acumulado := v_acumulado + v_delta;

        IF v_nuevo_acumulado < 0 THEN
            RAISE EXCEPTION 'El retiro supera el monto acumulado de la meta';
        END IF;
    ELSE
        v_nuevo_acumulado := NULL;
        v_estado_evento   := NULL;
    END IF;

    -- -------- Escritura atómica: movimiento + saldo + meta --------
    INSERT INTO movimientos_dinero
        (id_cuenta, id_usuario, id_evento, tipo_movimiento, monto, concepto, estado_pago)
    VALUES
        (p_id_cuenta, p_id_usuario, p_id_evento, v_tipo, p_monto, p_concepto, 'CONFIRMADO')
    RETURNING id_movimiento INTO v_id_movimiento;

    UPDATE cuentas_ahorro
       SET saldo_actual = v_nuevo_saldo
     WHERE id_cuenta = p_id_cuenta;

    IF p_id_evento IS NOT NULL THEN
        UPDATE eventos_y_metas
           SET monto_acumulado = v_nuevo_acumulado,
               estado = CASE
                   WHEN v_nuevo_acumulado >= v_objetivo THEN 'COMPLETADO'
                   ELSE 'PENDIENTE'
               END
         WHERE id_evento = p_id_evento
        RETURNING estado INTO v_estado_evento;
    END IF;

    v_mensaje := CASE
        WHEN v_tipo = 'APORTE' THEN '¡Aporte registrado! Tu cofre crece.'
        ELSE 'Retiro registrado. Tu cofre quedó actualizado.'
    END;

    -- -------- Respuesta para web / Discord --------
    RETURN json_build_object(
        'ok',                      TRUE,
        'mensaje',                 v_mensaje,
        'id_movimiento',           v_id_movimiento,
        'tipo_movimiento',         v_tipo,
        'monto',                   p_monto,
        'saldo_anterior',          v_saldo_actual,
        'nuevo_saldo',             v_nuevo_saldo,
        'id_evento',               p_id_evento,
        'nuevo_acumulado_evento',  v_nuevo_acumulado,
        'estado_evento',           v_estado_evento,
        'estado_pago',             'CONFIRMADO'
    );
END;
$$;

COMMENT ON FUNCTION public.registrar_movimiento_ahorro(INT, INT, INT, VARCHAR, NUMERIC, TEXT) IS
    'Registra APORTE/RETIRO de forma atómica con FOR UPDATE; rollback automático ante validación fallida.';

-- La app web y la Lambda de Discord usan la anon key / service_role key.
GRANT EXECUTE ON FUNCTION public.registrar_movimiento_ahorro(INT, INT, INT, VARCHAR, NUMERIC, TEXT)
    TO anon, authenticated;

-- ============================================================================
-- Pruebas manuales de COMMIT y ROLLBACK (evidencia para el examen)
-- ============================================================================
-- COMMIT exitoso:
-- BEGIN;
-- SELECT registrar_movimiento_ahorro(1, 1, NULL, 'APORTE', 10, 'Prueba de aporte');
-- COMMIT;
--
-- ROLLBACK atómico (saldo insuficiente):
-- BEGIN;
-- SELECT registrar_movimiento_ahorro(1, 1, NULL, 'RETIRO', 99999, 'Prueba de retiro inválido');
-- ERROR:  Saldo insuficiente para realizar el retiro
-- ROLLBACK;
-- Verificación: ni el saldo ni movimientos_dinero cambiaron.

-- EXTENSION_HOOK (Fase 4): el bot de Discord puede envolver esta RPC sin
-- modificarla; aquí se podrían añadir validaciones extra (límites diarios,
-- monedas, etc.) sin tocar el núcleo transaccional.
