import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { VISTAS } from '../lib/catalog'
import { money } from '../lib/movements'
import DataTable from '../components/DataTable'

function resumen(vista, rows) {
  if (vista.key === 'vw_reporte_consolidado_saldos') {
    return [{ label: 'Total combinado', valor: money(rows.reduce((a, r) => a + Number(r.total_combinado || 0), 0)) }, { label: 'Personas', valor: rows.length }]
  }
  if (vista.key === 'vw_reporte_progreso_eventos') {
    const promedio = rows.length ? rows.reduce((a, r) => a + Number(r.porcentaje_avance || 0), 0) / rows.length : 0
    return [{ label: 'Avance promedio', valor: `${promedio.toFixed(1)}%` }, { label: 'Metas activas', valor: rows.length }]
  }
  return [
    { label: 'Balance neto', valor: money(rows.reduce((a, r) => a + Number(r.balance_neto || 0), 0)) },
    { label: 'Filas', valor: rows.length },
  ]
}

export default function Reportes() {
  const [indice, setIndice] = useState(0)
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const vista = VISTAS[indice]

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError('')
    supabase.from(vista.key).select('*').then(({ data, error: err }) => {
      if (!activo) return
      if (err) { setError(err.message); setRows([]) } else setRows(data || [])
      setCargando(false)
    })
    return () => { activo = false }
  }, [vista.key])

  const cards = resumen(vista, rows)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">Reportes (3) · Vistas SQL con JOIN</p>
        <h1 className="mt-1 text-3xl font-extrabold">Reportes</h1>
        <p className="mt-2 text-sm text-muted">Los mismos datos que Supabase, cruzados con JOIN y agrupaciones sin duplicar sumas.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {VISTAS.map((v, i) => (
          <button key={v.key} type="button" onClick={() => setIndice(i)}
            className={`btn ${i === indice ? 'bg-accent text-surface' : 'border border-muted/30 text-muted hover:text-ink'}`}>
            {v.icon} {v.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-xs uppercase tracking-wide text-muted">{c.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-accent">{c.valor}</p>
          </div>
        ))}
        <div className="card">
          <p className="text-xs uppercase tracking-wide text-muted">Fuente SQL</p>
          <p className="mt-2 truncate font-mono text-xs text-muted">{vista.key}</p>
        </div>
      </div>

      <section className="card">
        <h2 className="mb-1 text-lg font-bold">{vista.icon} {vista.label}</h2>
        <p className="mb-4 text-xs text-muted">{vista.description}</p>
        {error ? (
          <p className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{error}</p>
        ) : cargando ? (
          <p className="text-sm text-muted">Cargando reporte…</p>
        ) : (
          <DataTable columns={vista.columns} rows={rows} emptyMessage="Aún no hay datos en esta vista." />
        )}
      </section>

      {/* EXTENSION_HOOK (Fase 5): botón "Exportar CSV" de estas mismas 3 vistas.
          Añadir aquí sin modificar las tarjetas resumen ni el selector de pestañas. */}
    </div>
  )
}
