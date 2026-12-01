import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATALOGO } from '../lib/catalog'
import Icon from './Icon'
import AuthModal from './AuthModal'

const enlaces = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/movimientos', label: 'Mover dinero' },
  { to: '/eventos', label: 'Eventos y metas' },
  { to: '/reportes', label: 'Reportes' },
]

const claseNav = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-bluesoft text-ink' : 'text-muted hover:bg-paper hover:text-ink'
  }`

export default function Header() {
  const { users, activeUserId, setActiveUserId, etiquetaUsuario, theme, setTheme, session, logout, login, register } = useApp()
  const [authOpen, setAuthOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 text-base font-bold tracking-tight text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-bluesoft text-ink">
            <Icon name="pill" className="h-4 w-4" strokeWidth={2} />
          </span>
          Udonge <span className="font-medium text-muted">in currencies saves</span>
        </Link>

        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto md:order-none md:w-auto" aria-label="Navegación principal">
          {enlaces.map((e) => (
            <NavLink key={e.to} to={e.to} end={e.end} className={claseNav}>{e.label}</NavLink>
          ))}
        </nav>

        <div className="relative ml-auto flex items-center gap-2">
          {session?.user ? (
            <div className="flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs text-muted">
              <Icon name="user" className="h-4 w-4" />
              <span className="max-w-40 truncate text-sm font-semibold text-ink">{session.user.email}</span>
              <button type="button" className="btn-quiet px-2 py-1 text-xs" onClick={logout}>Salir</button>
            </div>
          ) : (
            <>
              <label className="flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs text-muted">
                Operando como
                <select className="bg-transparent text-sm font-semibold text-ink outline-none"
                  value={activeUserId} onChange={(e) => setActiveUserId(e.target.value)} aria-label="Usuario activo">
                  {users.length === 0 && <option value={activeUserId}>Cargando…</option>}
                  {users.map((u) => (
                    <option key={u.id_usuario} value={u.id_usuario} className="bg-card text-ink">
                      {u.id_usuario === activeUserId ? `Tú · ${u.nombre}` : u.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={() => setAuthOpen(true)}>
                <Icon name="user" className="h-4 w-4" /> Entrar
              </button>
            </>
          )}
          <select className="input w-auto py-2 text-xs" value={theme}
            onChange={(e) => setTheme(e.target.value)} aria-label="Atmósfera visual">
            <option value="light">Azul · rosa</option>
            <option value="minimal">Minimalista</option>
          </select>
          <details className="relative">
            <summary className={`cursor-pointer list-none ${claseNav({ isActive: false })}`} aria-label="Administrar catálogos">
              <Icon name="grid" className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Administrar</span>
              <Icon name="chevron" className="ml-1 hidden h-3.5 w-3.5 sm:inline" />
            </summary>
            <div className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-line bg-card p-1.5 shadow-sleeve">
              {CATALOGO.map((t) => (
                <NavLink key={t.key} to={`/admin/${t.key}`}
                  className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted hover:bg-bluesoft hover:text-ink">
                  <Icon name={t.glyph} className="h-4 w-4" /> {t.label}
                </NavLink>
              ))}
            </div>
          </details>
        </div>
      </div>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onLogin={login} onRegister={register} />}
    </header>
  )
}
