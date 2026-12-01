import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATALOGO } from '../lib/catalog'

const enlaces = [
  { to: '/', label: '🏠 Inicio (Cofres)', end: true },
  { to: '/movimientos', label: '💸 Mover Dinero' },
  { to: '/eventos', label: '🎯 Eventos y Viajes' },
  { to: '/reportes', label: '📊 Reportes (3)' },
]

const claseNav = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-accent text-surface' : 'text-muted hover:bg-muted/10 hover:text-ink'
  }`

export default function Header() {
  const { users, activeUserId, setActiveUserId, etiquetaUsuario, theme, setTheme } = useApp()

  return (
    <header className="sticky top-0 z-20 border-b border-muted/20 bg-panel/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <span className="text-2xl text-accent">🪙</span>
          <span>Udonge <span className="text-accent">saves</span></span>
        </Link>

        <nav className="order-3 flex w-full gap-1 overflow-x-auto pb-1 md:order-none md:w-auto md:pb-0" aria-label="Navegación principal">
          {enlaces.map((e) => (
            <NavLink key={e.to} to={e.to} end={e.end} className={claseNav}>{e.label}</NavLink>
          ))}
          <details className="relative">
            <summary className={`cursor-pointer list-none ${claseNav({ isActive: false })}`}>
              🗂️ Administrar Catálogos ▾
            </summary>
            <div className="absolute left-0 top-full z-30 mt-2 grid w-64 grid-cols-1 gap-1 rounded-xl border border-muted/25 bg-panel p-2 shadow-vault">
              {CATALOGO.map((t) => (
                <NavLink key={t.key} to={`/admin/${t.key}`} className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-accent/15 hover:text-ink">
                  {t.icon} {t.label}
                </NavLink>
              ))}
            </div>
          </details>
        </nav>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-muted/25 bg-surface px-3 py-1.5">
            <span className="text-xs text-muted">Operando como:</span>
            <select className="bg-transparent text-sm font-semibold text-ink outline-none" value={activeUserId} onChange={(e) => setActiveUserId(e.target.value)} aria-label="Usuario activo">
              {users.length === 0 && <option value={activeUserId}>Cargando…</option>}
              {users.map((u) => (
                <option key={u.id_usuario} value={u.id_usuario} className="bg-panel text-ink">
                  {etiquetaUsuario(u)} · {u.nombre}
                </option>
              ))}
            </select>
          </div>
          <select className="input w-auto py-2 text-xs" value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Atmósfera visual">
            <option value="frontera">✨ Frontera (Teyvat–Gensokyo)</option>
            <option value="minimal">⬜ Minimalista</option>
          </select>
        </div>
      </div>
    </header>
  )
}
