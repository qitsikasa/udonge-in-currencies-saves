import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Movimientos from './pages/Movimientos'
import EventosMetas from './pages/EventosMetas'
import Crud from './pages/Crud'
import { useApp } from './context/AppContext'
import { envListo } from './lib/supabase'

const Reportes = lazy(() => import('./pages/Reportes'))

export default function App() {
  const { theme } = useApp()
  return (
    <div className={`min-h-screen bg-paper text-ink theme-${theme}`}>
      {!envListo && (
        <div className="bg-danger/10 px-5 py-3 text-center text-sm text-danger">
          Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en web/.env.local
        </div>
      )}
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/movimientos" element={<Movimientos />} />
          <Route path="/eventos" element={<EventosMetas />} />
          <Route path="/reportes" element={<Suspense fallback={<p className="text-sm text-muted">Cargando reportes…</p>}><Reportes /></Suspense>} />
          <Route path="/admin/:tabla" element={<Crud />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs text-muted">
        Udonge in currencies saves · Proyecto final AS
      </footer>
    </div>
  )
}
