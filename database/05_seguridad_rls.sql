-- ============================================================================
-- Udonge in currencies saves — Cofre Frontera
-- 05_seguridad_rls.sql
-- Endurecimiento opcional para el despliegue en Supabase. NO forma parte del
-- entregable .sql de la asignatura (que es 01 + 02 + 03) y NO modifica tablas
-- preexistentes como `contador_remilia`.
-- Ejecutar DESPUÉS de 01, 02 y 03.
-- ============================================================================

-- Las vistas pasan a evaluar permisos/RLS del usuario que consulta, en vez de
-- los del creador (postgres). La app web tiene SELECT explícito, así que sigue
-- funcionando igual y desaparece el aviso "Security Definer View".
ALTER VIEW public.vw_reporte_consolidado_saldos   SET (security_invoker = true);
ALTER VIEW public.vw_reporte_progreso_eventos     SET (security_invoker = true);
ALTER VIEW public.vw_reporte_actividad_categorias SET (security_invoker = true);

-- RLS activado en las 8 tablas nuevas con política de demostración abierta.
-- Esto mantiene el funcionamiento de la app (usa solo la anon key) y elimina
-- el aviso "RLS Disabled in Public". En producción bastará con cambiar estas
-- políticas por `auth.uid() = id_usuario` / pertenencia al grupo.
DO $do$
DECLARE
    v_tabla TEXT;
BEGIN
    FOREACH v_tabla IN ARRAY ARRAY[
        'usuarios',
        'grupos_ahorro',
        'miembros_grupo',
        'cuentas_ahorro',
        'categorias_financieras',
        'eventos_y_metas',
        'movimientos_dinero',
        'recordatorios_y_notas'
    ]
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_tabla);
        EXECUTE format('DROP POLICY IF EXISTS acceso_demo_publico ON public.%I', v_tabla);
        EXECUTE format(
            'CREATE POLICY acceso_demo_publico ON public.%I FOR ALL TO anon, authenticated '
            'USING (true) WITH CHECK (true)', v_tabla
        );
    END LOOP;
END
$do$;

-- EXTENSION_HOOK (producción): sustituir `USING (true)` por políticas reales
-- de pertenencia a grupo/usuario sin tocar la RPC transaccional.
