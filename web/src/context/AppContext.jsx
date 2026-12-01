import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { cerrarSesion, registrarCuenta, iniciarSesion, sesionActual, suscribirAuth } from '../lib/auth'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [users, setUsers] = useState([])
  const [session, setSession] = useState(null)
  const [authCargando, setAuthCargando] = useState(true)
  const [activeUserId, setActiveUserIdState] = useState(() => {
    const guardado = Number(localStorage.getItem('udonge.usuarioActivo'))
    return Number.isFinite(guardado) && guardado > 0 ? guardado : 1
  })
  const [theme, setThemeState] = useState(() => {
    const guardado = localStorage.getItem('udonge.atmosfera')
    return guardado === 'minimal' ? 'minimal' : 'light'
  })
  const [cuentaActivaId, setCuentaActivaIdState] = useState(() => localStorage.getItem('udonge.cofreActivo') || '')

  const recargarUsuarios = useCallback(async () => {
    const { data, error } = await supabase.from('usuarios').select('*').order('id_usuario')
    if (!error) {
      const lista = data || []
      setUsers(lista)
      if (lista.length && !lista.some((u) => u.id_usuario === activeUserId)) {
        setActiveUserIdState(lista[0].id_usuario)
        localStorage.setItem('udonge.usuarioActivo', String(lista[0].id_usuario))
      }
    }
  }, [activeUserId])

  // Sincroniza el usuario activo con la sesión autenticada.
  useEffect(() => {
    if (!session?.user?.email) return
    const email = session.user.email
    const u = users.find((x) => x.email === email)
    if (u) {
      setActiveUserIdState(u.id_usuario)
      localStorage.setItem('udonge.usuarioActivo', String(u.id_usuario))
    }
  }, [session, users])

  useEffect(() => { recargarUsuarios() }, [recargarUsuarios])

  useEffect(() => {
    sesionActual().then((s) => { setSession(s); setAuthCargando(false) })
    const unsub = suscribirAuth((s) => setSession(s))
    return unsub
  }, [])

  const setActiveUserId = (id) => {
    if (session) return // en modo autenticado no se cambia manualmente
    const n = Number(id)
    localStorage.setItem('udonge.usuarioActivo', String(n))
    setActiveUserIdState(n)
  }

  const setTheme = (valor) => {
    localStorage.setItem('udonge.atmosfera', valor)
    setThemeState(valor)
  }

  const setCuentaActivaId = (id) => {
    const valor = id === '' || id == null ? '' : String(id)
    localStorage.setItem('udonge.cofreActivo', valor)
    setCuentaActivaIdState(valor)
  }

  const activeUser = users.find((u) => u.id_usuario === activeUserId) || { id_usuario: activeUserId, nombre: 'Udonge' }

  const etiquetaUsuario = (user) => {
    if (user.id_usuario === activeUserId) return 'Tú'
    return user.nombre
  }

  const login = async (email, password, captchaToken) => {
    const r = await iniciarSesion(email, password, captchaToken)
    if (r.ok) await recargarUsuarios()
    return r
  }

  const register = async (email, password, nombre, captchaToken) => {
    const r = await registrarCuenta(email, password, nombre, captchaToken)
    if (r.ok) await recargarUsuarios()
    return r
  }

  const logout = async () => {
    await cerrarSesion()
    setSession(null)
    setActiveUserIdState(1)
    localStorage.setItem('udonge.usuarioActivo', '1')
  }

  return (
    <AppContext.Provider value={{
      users, activeUser, activeUserId, setActiveUserId, etiquetaUsuario, recargarUsuarios,
      theme, setTheme, cuentaActivaId, setCuentaActivaId,
      session, authCargando, login, register, logout,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider')
  return ctx
}
