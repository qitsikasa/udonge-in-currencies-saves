import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { money } from '../lib/movements'

const HITOS = [25, 50, 75, 100]

export default function EventosMetas() {
  const [eventos, setEventos] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    const { data, error } = await supabase
      .from('vw_reporte_progreso_eventos')
      .select('*')
      .order('fecha_evento')
    if (!error) setEventos(data || [])
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Eventos y Viajes · Progreso dotado</p>
          <h1 className="mt-1 text-3xl font-extrabold">Nuestras metas</h1>
          <p className="mt-2 text-sm text-muted">Cada peso tiene un destino y un ritmo. Mira cuánto falta y cuánto conviene ahorrar por semana.</p>
        </div>
        <Link to="/admin/eventos_y_metas" className="btn-ghost">+ Nueva meta</Link>
      </div>

      {cargando ? (
        <p className="text-sm text-muted">Cargando metas…</p>
      ) : eventos.length === 0 ? (
        <div className="card text-center text-sm text-muted">🌱 Aún no hay metas, crea la primero.</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {eventos.map((e) => {
            const pct = Math.min(100, Math.max(0, Number(e.porcentaje_avance) || 0))
            return (
              <article key={e.id_evento} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`badge ${e.es_fecha_tentativa ? 'bg-muted/20 text-muted' : 'bg-accent/20 text-accent'}`}>
                      {e.es_fecha_tentativa ? '📅 Fecha tentativa' : '📌 Fecha fija'}
                    </span>
                    <h2 className="mt-3 text-xl font-bold">{e.titulo}</h2>
                    <p className="mt-1 text-xs text-muted">{e.descripcion || 'Sin descripción'}</p>
                  </div>
                  <span className={`badge ${e.estado === 'COMPLETADO' ? 'bg-ok/20 text-ok' : 'bg-muted/15 text-muted'}`}>{e.estado}</span>
                </div>

                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-muted">Acumulado</p>
                    <p className="text-2xl font-extrabold">{money(e.monto_acumulado)}</p>
                  </div>
                  <p className="text-sm text-muted">de {money(e.monto_objetivo)}</p>
                </div>

                <div className="relative mt-4">
                  <div className="barra">
                    <div style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-2 flex justify-between text-[10px] text-muted">
                    {HITOS.map((h) => (
                      <span key={h} className={pct >= h ? 'font-bold text-accent' : ''}>{h === 100 ? '¡Lograda!' : `${h}%`}</span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-surface/60 p-3 text-center">
                  <div>
                    <p className="text-[10px] uppercase text-muted">Faltan</p>
                    <p className="text-sm font-bold">{money(e.monto_faltante)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted">Días</p>
                    <p className="text-sm font-bold">{e.dias_restantes}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted">Ritmo/semana</p>
                    <p className="text-sm font-bold text-accent">{money(e.ahorro_sugerido_semanal)}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted">
                  {e.estado === 'COMPLETADO' ? '¡Meta lograda! Ya puedes celebrarla 🎉' : `Faltan ${money(e.monto_faltante)} · Ritmo sugerido: ${money(e.ahorro_sugerido_semanal)}/semana`}
                </p>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
