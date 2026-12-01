import { supabase } from './supabase'

export async function sesionActual() {
  const { data } = await supabase.auth.getSession()
  return data?.session || null
}

export async function iniciarSesion(email, password, captchaToken) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email, password,
    options: captchaToken ? { captchaToken } : undefined,
  })
  if (error) return { ok: false, error }
  return { ok: true, session: data.session, user: data.user }
}

export async function registrarCuenta(email, password, nombre, captchaToken) {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: captchaToken ? { captchaToken } : undefined,
  })
  if (error) return { ok: false, error }
  if (data.user) {
    const { error: errInsert } = await supabase.from('usuarios').insert({
      nombre, alias_discord: email.split('@')[0], email,
      auth_user_id: data.user.id,
    })
    if (errInsert) return { ok: false, error: errInsert }
  }
  return { ok: true, user: data.user }
}

export async function cerrarSesion() {
  await supabase.auth.signOut()
}

export function suscribirAuth(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}
