import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY

export default function AuthModal({ onClose, onLogin, onRegister }) {
  const [modo, setModo] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState('')
  const widgetRef = useRef(null)
  const widgetIdRef = useRef(null)

  useEffect(() => {
    if (!SITE_KEY) return
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.turnstile && widgetRef.current) {
        widgetIdRef.current = window.turnstile.render(widgetRef.current, {
          sitekey: SITE_KEY,
          callback: (token) => setCaptchaToken(token),
          'expired-callback': () => setCaptchaToken(''),
        })
      }
    }
    document.head.appendChild(script)
    return () => {
      if (widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current)
      script.remove()
    }
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (SITE_KEY && !captchaToken) {
      setError('Completa la verificación anti-bot.')
      return
    }
    setLoading(true)
    const r = modo === 'login'
      ? await onLogin(email.trim(), password, captchaToken || undefined)
      : await onRegister(email.trim(), password, nombre.trim() || email.split('@')[0], captchaToken || undefined)
    setLoading(false)
    if (!r?.ok) {
      setError(r?.error?.message || 'No se pudo completar la operación.')
      if (SITE_KEY && window.turnstile && widgetIdRef.current) {
        window.turnstile.reset(widgetIdRef.current)
        setCaptchaToken('')
      }
      return
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-ink/30 p-4" role="dialog" aria-modal="true">
      <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-line bg-card p-6 shadow-sleeve">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>
          <button type="button" onClick={onClose} className="btn-quiet p-2" aria-label="Cerrar"><Icon name="close" /></button>
        </div>
        <div className="mb-4 flex gap-2">
          <button type="button" onClick={() => setModo('login')} className={`btn ${modo === 'login' ? 'bg-ink text-white' : 'border border-line text-muted'}`}>Iniciar sesión</button>
          <button type="button" onClick={() => setModo('register')} className={`btn ${modo === 'register' ? 'bg-ink text-white' : 'border border-line text-muted'}`}>Crear cuenta</button>
        </div>
        <div className="space-y-3">
          {modo === 'register' && (
            <label>
              <span className="label">Nombre</span>
              <input className="input" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </label>
          )}
          <label>
            <span className="label">Correo</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            <span className="label">Contraseña</span>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>
        </div>
        {SITE_KEY && <div ref={widgetRef} className="mt-4" />}
        {!SITE_KEY && (
          <p className="mt-4 text-xs text-muted">CAPTCHA no configurado: modo demo sin verificación anti-bot.</p>
        )}
        {error && <p className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={loading || (SITE_KEY && !captchaToken)}>
            <Icon name="check" className="h-4 w-4" /> {loading ? 'Procesando…' : modo === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </div>
      </form>
    </div>
  )
}
