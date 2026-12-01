import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [users, setUsers] = useState([])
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

  useEffect(() => { recargarUsuarios() }, [recargarUsuarios])

  const setActiveUserId = (id) => {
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
    if (user.id_usuario === 1) return 'Tú'
    if (user.id_usuario === 2) return 'Tu Esposo'
    return user.nombre
  }

  return (
    <AppContext.Provider value={{
      users, activeUser, activeUserId, setActiveUserId, etiquetaUsuario, recargarUsuarios,
      theme, setTheme, cuentaActivaId, setCuentaActivaId,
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
