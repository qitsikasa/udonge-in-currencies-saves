-- ============================================================================
-- Udonge in currencies saves — Endurecimiento de producción (Supabase Auth)
-- Ejecutar DESPUÉS de 01..05. NO forma parte del entregable .sql de la asignatura.
-- Migraciones aplicadas en Supabase: fase6_auth_columna_usuarios,
-- fase6_rls_por_usuario, fase6_rpc_validacion_auth, fase6_fix_recursion_rls.
-- ============================================================================

-- 1. Vincular cada fila de usuarios con su cuenta de Supabase Auth
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE;
CREATE INDEX IF NOT EXISTS idx_usuarios_auth_user ON public.usuarios (auth_user_id);

-- 2. Helper SECURITY DEFINER para evitar recursión infinita en RLS
CREATE OR REPLACE FUNCTION public.grupos_del_usuario_actual()
RETURNS SETOF INT
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT mg.id_grupo
  FROM public.miembros_grupo mg
  JOIN public.usuarios u ON u.id_usuario = mg.id_usuario
  WHERE u.auth_user_id = auth.uid();
$$;
GRANT EXECUTE ON FUNCTION public.grupos_del_usuario_actual() TO anon, authenticated;

-- 3. RLS: demo (anon) abierto; autenticado acotado al propio usuario/grupo.
--    (Ver migraciones fase6_rls_por_usuario y fase6_fix_recursion_rls para el
--     detalle completo de las políticas por tabla.)

-- 4. La RPC valida auth.uid() cuando hay sesión, sin romper el modo demo (anon).
--    (Ver migración fase6_rpc_validacion_auth.)

-- EXTENSION_HOOK (producción): añadir aquí políticas más finas (por rol,
-- límites diarios, etc.) sin tocar el núcleo transaccional.
