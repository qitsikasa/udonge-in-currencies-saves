-- ============================================================================
-- Udonge in currencies saves — Cofre Frontera
-- 04_seed_datos_prueba.sql
-- Datos realistas de demostración: 2 usuarios, 1 grupo, 3 cuentas,
-- 5 categorías, 2 eventos (uno fecha fija, uno tentativa), movimientos y notas.
-- IMPORTANTE: ejecutar DESPUÉS de 01, 02 y 03.
-- Los movimientos se insertan llamando a la RPC para que saldos y metas
-- queden siempre consistentes y se demuestre la transacción atómica.
-- ============================================================================

-- -------- Usuarios --------
INSERT INTO public.usuarios (id_usuario, nombre, alias_discord, email, fecha_registro) VALUES
    (1, 'Udonge', 'udonge#2233', 'udonge@example.com', NOW() - INTERVAL '40 days'),
    (2, 'Aether', 'aether#4417', 'aether@example.com', NOW() - INTERVAL '38 days')
ON CONFLICT (id_usuario) DO NOTHING;

-- -------- Grupo compartido --------
INSERT INTO public.grupos_ahorro (id_grupo, nombre_grupo, descripcion, fecha_creacion) VALUES
    (1, 'Santuario Teyvat-Gensokyo',
        'Cofre compartido de la pareja para viajes, hogar y ofrendas.',
        NOW() - INTERVAL '37 days')
ON CONFLICT (id_grupo) DO NOTHING;

-- -------- Miembros --------
INSERT INTO public.miembros_grupo (id_miembro, id_grupo, id_usuario, rol, fecha_union) VALUES
    (1, 1, 1, 'LIDER',   NOW() - INTERVAL '37 days'),
    (2, 1, 2, 'MIEMBRO', NOW() - INTERVAL '36 days')
ON CONFLICT (id_miembro) DO NOTHING;

-- -------- Cuentas --------
INSERT INTO public.cuentas_ahorro
    (id_cuenta, nombre_cuenta, tipo_cuenta, id_usuario, id_grupo, saldo_actual, moneda, estado) VALUES
    (1, 'Cofre Personal de Udonge', 'PERSONAL',   1, NULL, 0, 'USD', 'ACTIVA'),
    (2, 'Cofre Personal de Aether', 'PERSONAL',   2, NULL, 0, 'USD', 'ACTIVA'),
    (3, 'Cofre del Santuario',      'COMPARTIDA', NULL, 1, 0, 'USD', 'ACTIVA')
ON CONFLICT (id_cuenta) DO NOTHING;

-- -------- Categorías --------
INSERT INTO public.categorias_financieras (id_categoria, nombre, tipo_alcance, descripcion) VALUES
    (1, 'Viajes y Eventos',    'AMBOS',    'Boletos, hospedaje y experiencias del viaje.'),
    (2, 'Hogar y Suministros', 'GRUPAL',   'Gasto compartido del santuario.'),
    (3, 'Comida y Ofrendas',   'PERSONAL', 'Gastos diarios de cada persona.'),
    (4, 'Regalos y Recuerdos', 'AMBOS',    'Detalles y cápsulas de recuerdos.'),
    (5, 'Ahorro General',      'AMBOS',    'Meta libre sin destino asignado.')
ON CONFLICT (id_categoria) DO NOTHING;

-- -------- Eventos y metas --------
INSERT INTO public.eventos_y_metas
    (id_evento, titulo, descripcion, fecha_evento, es_fecha_tentativa,
     monto_objetivo, monto_acumulado, id_cuenta, id_categoria, estado) VALUES
    (1, 'Viaje a Inazuma',
        'Tres días en Inazuma: boletos, hospedaje y comida.',
        DATE '2026-12-20', FALSE, 500, 0, 3, 1, 'PENDIENTE'),
    (2, 'Departamento en Liyue',
        'Enganche del futuro departamento cerca del puerto.',
        DATE '2027-06-30', TRUE, 1500, 0, 1, 5, 'PENDIENTE')
ON CONFLICT (id_evento) DO NOTHING;

-- -------- Movimientos (vía RPC: COMMIT atómico) --------
SELECT registrar_movimiento_ahorro(1, 1, NULL, 'APORTE', 200, 'Ofrenda inicial de Udonge');
SELECT registrar_movimiento_ahorro(2, 2, NULL, 'APORTE', 150, 'Ahorro semanal de Aether');
SELECT registrar_movimiento_ahorro(3, 1, 1,    'APORTE', 120, 'Aporte al viaje: Udonge');
SELECT registrar_movimiento_ahorro(3, 2, 1,    'APORTE', 180, 'Aporte al viaje: Aether');
SELECT registrar_movimiento_ahorro(1, 1, 2,    'APORTE',  50, 'Ahorro para el depósito');
SELECT registrar_movimiento_ahorro(1, 1, NULL, 'RETIRO',  25, 'Comida y ofrendas de la semana');

-- -------- Recordatorios y notas --------
INSERT INTO public.recordatorios_y_notas
    (id_nota, id_evento, id_usuario, mensaje, fecha_recordatorio, notificado) VALUES
    (1, 1, 1, 'Comprar boletos antes del 15 de diciembre.', DATE '2026-12-15', FALSE),
    (2, 2, 2, 'Revisar presupuesto del depósito en Liyue.', DATE '2027-05-01', FALSE),
    (3, NULL, 1, 'Cápsula de recuerdos: nuestro primer viaje juntos.', NULL, FALSE)
ON CONFLICT (id_nota) DO NOTHING;

-- -------- Sincronizar secuencias tras insertar IDs explícitos --------
SELECT setval(pg_get_serial_sequence('public.usuarios', 'id_usuario'),
              (SELECT MAX(id_usuario) FROM public.usuarios));
SELECT setval(pg_get_serial_sequence('public.grupos_ahorro', 'id_grupo'),
              (SELECT MAX(id_grupo) FROM public.grupos_ahorro));
SELECT setval(pg_get_serial_sequence('public.miembros_grupo', 'id_miembro'),
              (SELECT MAX(id_miembro) FROM public.miembros_grupo));
SELECT setval(pg_get_serial_sequence('public.cuentas_ahorro', 'id_cuenta'),
              (SELECT MAX(id_cuenta) FROM public.cuentas_ahorro));
SELECT setval(pg_get_serial_sequence('public.categorias_financieras', 'id_categoria'),
              (SELECT MAX(id_categoria) FROM public.categorias_financieras));
SELECT setval(pg_get_serial_sequence('public.eventos_y_metas', 'id_evento'),
              (SELECT MAX(id_evento) FROM public.eventos_y_metas));
SELECT setval(pg_get_serial_sequence('public.recordatorios_y_notas', 'id_nota'),
              (SELECT MAX(id_nota) FROM public.recordatorios_y_notas));

-- -------- Verificación esperada tras el seed --------
-- Cuentas:  C1 = 225, C2 = 150, C3 = 300
-- Metas:    Viaje a Inazuma = 300/500 (PENDIENTE); Departamento = 50/1500 (PENDIENTE)
-- Reporte:  Udonge = 225 personal + 300 compartido = 525
--           Aether = 150 personal + 300 compartido = 450
--
-- Prueba de ROLLBACK (no debe cambiar ningún saldo):
-- SELECT registrar_movimiento_ahorro(1, 1, NULL, 'RETIRO', 99999, 'Retiro inválido');
-- ERROR: Saldo insuficiente para realizar el retiro

-- EXTENSION_HOOK (Fase 5): añadir aquí notas/cápsulas extra para el widget
-- "Cápsula de Recuerdos" sin alterar los datos base de la demostración.
