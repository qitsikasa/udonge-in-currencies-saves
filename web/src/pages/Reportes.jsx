import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { VISTAS } from '../lib/catalog'
import { money } from '../lib/movements'
import Icon from '../components/Icon'
import DataTable from '../components/DataTable'

function resumen(vista, rows) {
  if (vista.key === 'vw_reporte_consolidado_saldos') {
    return [
      ['Suma de totales por persona', money(rows.reduce((a, r) => a + Number(r.total_combinado || 0), 0))],
      ['Personas', rows.length],
    ]
  }
  if (vista.key === 'vw_reporte_progreso_eventos') {
    const promedio = rows.length ? rows.reduce((a, r) => a + Number(r.porcentaje_avance || 0), 0) / rows.length : 0
    return [['Avance promedio', `${promedio.toFixed(1)}%`], ['Metas', rows.length]]
  }
  return [
    ['Balance neto', money(rows.reduce((a, r) => a + Number(r.balance_neto || 0), 0))],
    ['Filas', rows.length],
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
        <h1 className="text-2xl font-bold tracking-tight">Reportes</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Los datos cruzados de Supabase: JOIN y agrupaciones sin duplicar la cuenta compartida.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reportes disponibles">
        {VISTAS.map((v, i) => (
          <button key={v.key} type="button" role="tab" aria-selected={i === indice}
            onClick={() => setIndice(i)}
            className={`btn ${i === indice ? 'bg-ink text-white' : 'border border-line bg-card text-muted hover:text-ink'}`}>
            <Icon name={v.glyph} className="h-4 w-4" /> {v.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2 rounded-lg border border-blue/40 bg-bluesoft px-5 py-4">
        {cards.map(([label, valor]) => (
          <p key={label} className="text-sm text-muted">{label} <span className="tabular ml-2 text-lg font-bold text-ink">{valor}</span></p>
        ))}
        <p className="ml-auto font-mono text-xs text-muted">{vista.key}</p>
      </div>

      {indice === 0 && (
        <p className="text-xs text-muted">Nota: el cofre compartido se muestra en el total de cada miembro; la cifra de arriba suma totales individuales, no saldos únicos de cuenta.</p>
      )}

      <section className="rounded-xl border border-line bg-card p-5 shadow-sleeve">
        <h2 className="text-lg font-bold">{vista.label}</h2>
        <p className="mb-4 mt-1 text-sm text-muted">{vista.description}</p>
        {error ? (
          <p className="flex items-center gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"><Icon name="alert" className="h-4 w-4" /> {error}</p>
        ) : cargando ? (
          <p className="text-sm text-muted">Cargando reporte…</p>
        ) : (
          <DataTable columns={vista.columns} rows={rows} />
        )}
      </section>

      {/* EXTENSION_HOOK (Fase 5): añadir aquí la exportación CSV de estas
          mismas 3 vistas sin tocar el selector ni las cifras resumen. */}
    </div>
  )
}
