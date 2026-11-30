-- ============================================================================
-- Udonge in currencies saves — Cofre Frontera
-- 03_vistas_reportes.sql
-- Exactamente 3 vistas de reportes con JOIN / GROUP BY.
-- Regla anti-inflación: las sumas se agregan en CTEs 1:N antes de hacer JOIN,
-- para que un mismo saldo o movimiento no se cuente dos veces.
-- PostgreSQL 15+ / Supabase
-- ============================================================================

-- ----------------------------------------------------------------------------
-- VISTA 1: vw_reporte_consolidado_saldos
-- Saldo personal, saldo compartido de los grupos del usuario y total combinado.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.vw_reporte_consolidado_saldos AS
WITH saldo_personal AS (
    SELECT id_usuario,
           SUM(saldo_actual) AS total_personal
      FROM public.cuentas_ahorro
     WHERE tipo_cuenta = 'PERSONAL'
       AND estado = 'ACTIVA'
     GROUP BY id_usuario
),
grupos_del_usuario AS (
    -- DISTINCT evita duplicar cuentas compartidas si un usuario tiene varios roles
    SELECT DISTINCT id_usuario, id_grupo
      FROM public.miembros_grupo
),
saldo_compartido AS (
    SELECT gu.id_usuario,
           SUM(c.saldo_actual) AS total_compartido
      FROM grupos_del_usuario gu
      JOIN public.cuentas_ahorro c
        ON c.id_grupo = gu.id_grupo
       AND c.tipo_cuenta = 'COMPARTIDA'
       AND c.estado = 'ACTIVA'
     GROUP BY gu.id_usuario
)
SELECT u.id_usuario,
       u.nombre,
       u.alias_discord,
       COALESCE(sp.total_personal, 0)                       AS saldo_personal,
       COALESCE(sc.total_compartido, 0)                     AS saldo_compartido,
       COALESCE(sp.total_personal, 0)
         + COALESCE(sc.total_compartido, 0)                 AS total_combinado
  FROM public.usuarios u
  LEFT JOIN saldo_personal    sp ON sp.id_usuario = u.id_usuario
  LEFT JOIN saldo_compartido  sc ON sc.id_usuario = u.id_usuario;

COMMENT ON VIEW public.vw_reporte_consolidado_saldos IS
    'Reporte 1: saldos personales, compartidos y totales por usuario (sin duplicar cuentas).';

GRANT SELECT ON public.vw_reporte_consolidado_saldos TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- VISTA 2: vw_reporte_progreso_eventos
-- Cruza eventos_y_metas, categorias_financieras, cuentas_ahorro y
-- movimientos_dinero. El conteo de movimientos se pre-agrega para no inflar
-- los importes de la meta al hacer JOIN 1:N.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.vw_reporte_progreso_eventos AS
WITH movimientos_por_evento AS (
    SELECT id_evento,
           COUNT(*) AS total_movimientos
      FROM public.movimientos_dinero
     WHERE id_evento IS NOT NULL
     GROUP BY id_evento
)
SELECT e.id_evento,
       e.titulo,
       e.descripcion,
       e.fecha_evento,
       e.es_fecha_tentativa,
       e.monto_objetivo,
       e.monto_acumulado,
       GREATEST(e.monto_objetivo - e.monto_acumulado, 0) AS monto_faltante,
       ROUND((e.monto_acumulado / NULLIF(e.monto_objetivo, 0)) * 100, 2)
                                                          AS porcentaje_avance,
       COALESCE(m.total_movimientos, 0)                   AS total_movimientos,
       e.estado,
       c.id_cuenta,
       c.nombre_cuenta,
       c.tipo_cuenta,
       cat.id_categoria,
       cat.nombre                                         AS categoria,
       GREATEST((e.fecha_evento - CURRENT_DATE), 0)       AS dias_restantes,
       CEIL(GREATEST((e.fecha_evento - CURRENT_DATE), 0)::NUMERIC / 7.0)
                                                          AS ahorro_sugerido_semanal
  FROM public.eventos_y_metas e
  JOIN public.cuentas_ahorro c
    ON c.id_cuenta = e.id_cuenta
  JOIN public.categorias_financieras cat
    ON cat.id_categoria = e.id_categoria
  LEFT JOIN movimientos_por_evento m
    ON m.id_evento = e.id_evento;

COMMENT ON VIEW public.vw_reporte_progreso_eventos IS
    'Reporte 2: progreso de metas con faltante, porcentaje, movimientos y ritmo semanal sugerido.';

GRANT SELECT ON public.vw_reporte_progreso_eventos TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- VISTA 3: vw_reporte_actividad_categorias
-- Cruza movimientos_dinero, usuarios, cuentas_ahorro y categorias_financieras
-- (la categoría se obtiene vía eventos_y_metas.id_categoria; las movidas sin
-- meta se agrupan como 'SIN CATEGORÍA'). Cada movimiento aporta una sola fila,
-- por lo que no hay productos cartesianos ni SUM duplicadas.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.vw_reporte_actividad_categorias AS
SELECT u.id_usuario,
       u.nombre                                            AS usuario,
       cat.id_categoria,
       COALESCE(cat.nombre, 'SIN CATEGORÍA')               AS categoria,
       c.tipo_cuenta,
       COUNT(*)                                            AS total_movimientos,
       COALESCE(SUM(m.monto) FILTER (WHERE m.tipo_movimiento = 'APORTE'), 0)
                                                           AS total_aportado,
       COALESCE(SUM(m.monto) FILTER (WHERE m.tipo_movimiento = 'RETIRO'), 0)
                                                           AS total_retirado,
       COALESCE(SUM(m.monto) FILTER (WHERE m.tipo_movimiento = 'APORTE'), 0)
         - COALESCE(SUM(m.monto) FILTER (WHERE m.tipo_movimiento = 'RETIRO'), 0)
                                                           AS balance_neto
  FROM public.movimientos_dinero m
  JOIN public.usuarios u
    ON u.id_usuario = m.id_usuario
  JOIN public.cuentas_ahorro c
    ON c.id_cuenta = m.id_cuenta
  LEFT JOIN public.eventos_y_metas e
    ON e.id_evento = m.id_evento
  LEFT JOIN public.categorias_financieras cat
    ON cat.id_categoria = e.id_categoria
 GROUP BY u.id_usuario,
          u.nombre,
          cat.id_categoria,
          COALESCE(cat.nombre, 'SIN CATEGORÍA'),
          c.tipo_cuenta;

COMMENT ON VIEW public.vw_reporte_actividad_categorias IS
    'Reporte 3: aportado, retirado y balance neto por persona, categoría y tipo de cuenta.';

GRANT SELECT ON public.vw_reporte_actividad_categorias TO anon, authenticated;

-- ============================================================================
-- Verificación rápida de rendimiento (EXPLAIN ANALYZE):
-- EXPLAIN ANALYZE SELECT * FROM vw_reporte_consolidado_saldos;
-- EXPLAIN ANALYZE SELECT * FROM vw_reporte_progreso_eventos;
-- EXPLAIN ANALYZE SELECT * FROM vw_reporte_actividad_categorias;
-- ============================================================================

-- EXTENSION_HOOK (Fase 2/5): el botón "Exportar CSV" de Reportes.jsx consume
-- estas mismas 3 vistas; cualquier columna extra debe añadirse al final.
