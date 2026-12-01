import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Movimientos from './pages/Movimientos'
import EventosMetas from './pages/EventosMetas'
import Reportes from './pages/Reportes'
import Crud from './pages/Crud'
import { useApp } from './context/AppContext'

export default function App() {
  const { theme } = useApp()
  return (
    <div className={`min-h-screen bg-surface text-ink theme-${theme}`}>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/movimientos" element={<Movimientos />} />
          <Route path="/eventos" element={<EventosMetas />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/admin/:tabla" element={<Crud />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs text-muted">
        Udonge in currencies saves · Cofre Frontera · Proyecto final AS
      </footer>
    </div>
  )
}
