import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { money } from '../lib/movements'
import Icon from '../components/Icon'

const HITOS = [25, 50, 75, 100]

export default function EventosMetas() {
  const [eventos, setEventos] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    const { data, error } = await supabase.from('vw_reporte_progreso_eventos').select('*').order('fecha_evento')
    if (!error) setEventos(data || [])
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Eventos y metas</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Cada meta es una funda con capacidad explícita: cuánto lleva, cuánto falta y el ritmo semanal para llegar a tiempo.
          </p>
        </div>
        <Link to="/admin/eventos_y_metas" className="btn-outline"><Icon name="plus" className="h-4 w-4" /> Nueva meta</Link>
      </div>

      {cargando ? (
        <p className="text-sm text-muted">Cargando metas…</p>
      ) : eventos.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-card px-5 py-8 text-sm text-muted">Aún no hay metas. Crea la primero.</p>
      ) : (
        <div className="space-y-5">
          {eventos.map((e) => {
            const pct = Math.max(0, Math.min(100, Number(e.porcentaje_avance) || 0))
            const compartida = e.tipo_cuenta === 'COMPARTIDA'
            return (
              <article key={e.id_evento} className="sleeve">
                <span className={`sleeve-tab ${compartida ? 'sleeve-tab-pink' : 'sleeve-tab-blue'}`}>
                  <Icon name={compartida ? 'users' : 'wallet'} className="h-3.5 w-3.5" />
                  {compartida ? 'Nuestro · compartido' : 'Mío · personal'}
                </span>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold">{e.titulo}</h2>
                    <p className="mt-1 text-sm text-muted">{e.descripcion || 'Sin descripción'}</p>
                  </div>
                  <span className={`badge ${e.es_fecha_tentativa ? 'bg-pinksoft text-ink' : 'bg-bluesoft text-ink'}`}>
                    {e.es_fecha_tentativa ? 'Fecha tentativa' : 'Fecha fija'} · {e.fecha_evento}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-2">
                  <div>
                    <span className="label">Acumulado</span>
                    <p className="tabular text-2xl font-bold">{money(e.monto_acumulado)}</p>
                  </div>
                  <p className="tabular text-sm text-muted">de {money(e.monto_objetivo)} · faltan {money(e.monto_faltante)}</p>
                  <p className="tabular ml-auto text-sm font-semibold">{money(e.ahorro_sugerido_semanal)} / semana · {e.dias_restantes} días</p>
                </div>

                <div className="mt-4">
                  <div className="fill-rule w-full"><div className={compartida ? 'bg-pink' : 'bg-blue'} style={{ width: `${pct}%` }} /></div>
                  <div className="mt-2 flex justify-between text-[11px] font-medium text-muted">
                    {HITOS.map((h) => <span key={h} className={pct >= h ? 'text-ink' : ''}>{h === 100 ? 'Meta lograda' : `${h}%`}</span>)}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
