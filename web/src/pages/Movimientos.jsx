import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'
import { money, registrarMovimiento } from '../lib/movements'
import Icon from '../components/Icon'
import DataTable from '../components/DataTable'

export default function Movimientos() {
  const { activeUserId, cuentaActivaId, setCuentaActivaId } = useApp()
  const [cuentas, setCuentas] = useState([])
  const [eventos, setEventos] = useState([])
  const [movimientos, setMovimientos] = useState([])
  const [eventoId, setEventoId] = useState('')
  const [monto, setMonto] = useState('')
  const [concepto, setConcepto] = useState('')
  const [aviso, setAviso] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const cargar = useCallback(async () => {
    const [c, e, m] = await Promise.all([
      supabase.from('cuentas_ahorro').select('*').order('id_cuenta'),
      supabase.from('eventos_y_metas').select('id_evento,titulo').order('id_evento'),
      supabase.from('movimientos_dinero').select('*').order('fecha_movimiento', { ascending: false }).limit(8),
    ])
    const fallo = [c, e, m].find((r) => r.error)
    setError(fallo ? 'No se pudieron cargar los movimientos. Revisa la conexión e inténtalo de nuevo.' : '')
    if (!c.error) setCuentas(c.data || [])
    if (!e.error) setEventos(e.data || [])
    if (!m.error) setMovimientos(m.data || [])
  }, [])

  useEffect(() => { cargar() }, [cargar, activeUserId])
  useEffect(() => {
    if (!cuentaActivaId && cuentas.length) setCuentaActivaId(String(cuentas[0].id_cuenta))
  }, [cuentas, cuentaActivaId, setCuentaActivaId])

  const cuenta = cuentas.find((c) => String(c.id_cuenta) === String(cuentaActivaId))

  const enviar = async (tipo) => {
    if (!cuentaActivaId || !monto || Number(monto) <= 0) {
      setAviso({ ok: false, texto: 'Elige un cofre y escribe un monto mayor a 0.' })
      return
    }
    setLoading(true)
    const r = await registrarMovimiento({
      cuentaId: cuentaActivaId, usuarioId: activeUserId, eventoId, tipo, monto,
      concepto: concepto.trim() || (tipo === 'APORTE' ? 'Aporte desde la web' : 'Retiro desde la web'),
    })
    setAviso({ ok: r.ok, texto: r.message })
    if (r.ok) { setMonto(''); setConcepto(''); await cargar() }
    setLoading(false)
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mover dinero</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Cada movimiento actualiza el saldo y la meta a la vez. Si algo falla, PostgreSQL revierte todo y el cofre queda protegido.
        </p>
      </div>

      <section className="rounded-xl border border-line bg-card p-6 shadow-sleeve">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <span className={`badge ${cuenta?.tipo_cuenta === 'COMPARTIDA' ? 'bg-pinksoft text-ink' : 'bg-bluesoft text-ink'}`}>
              {cuenta?.tipo_cuenta === 'COMPARTIDA'
                ? 'Nuestro · compartido'
                : cuenta?.id_usuario === activeUserId ? 'Mío · personal' : 'Él · personal'}
            </span>
            <h2 className="mt-3 text-lg font-semibold">{cuenta?.nombre_cuenta || 'Elige un cofre'}</h2>
          </div>
          <div className="text-right">
            <span className="label">Saldo disponible</span>
            <p className="tabular text-2xl font-bold">{money(cuenta?.saldo_actual || 0)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="mv-cuenta">Cofre</label>
            <select id="mv-cuenta" className="input" value={cuentaActivaId} onChange={(e) => setCuentaActivaId(e.target.value)}>
              <option value="">Elige un cofre…</option>
              {cuentas.map((c) => <option key={c.id_cuenta} value={c.id_cuenta}>{c.nombre_cuenta} · {c.tipo_cuenta}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="mv-meta">Meta (opcional)</label>
            <select id="mv-meta" className="input" value={eventoId} onChange={(e) => setEventoId(e.target.value)}>
              <option value="">Sin meta específica</option>
              {eventos.map((e) => <option key={e.id_evento} value={e.id_evento}>{e.titulo}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <div>
            <span className="label">Monto</span>
            <div className="flex flex-wrap gap-2">
              {[10, 20, 50].map((n) => <button key={n} type="button" className="chip" onClick={() => setMonto(String(n))}>+{n}</button>)}
              <input className="input w-32" type="number" min="0.01" step="0.01" placeholder="Monto" value={monto} onChange={(e) => setMonto(e.target.value)} aria-label="Monto" />
              <input className="input w-56" type="text" placeholder="Concepto" value={concepto} onChange={(e) => setConcepto(e.target.value)} aria-label="Concepto" />
            </div>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" className="btn-blue" disabled={loading} onClick={() => enviar('APORTE')}>
              <Icon name="plus" className="h-4 w-4" /> Añadir ahorro
            </button>
            <button type="button" className="btn-outline" disabled={loading} onClick={() => enviar('RETIRO')}>
              <Icon name="minus" className="h-4 w-4" /> Retirar dinero
            </button>
          </div>
        </div>

        {error && <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">{error} <button type="button" className="underline" onClick={cargar}>Reintentar</button></p>}
        {aviso && (
          <p className={`step-in mt-5 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium ${aviso.ok ? 'bg-bluesoft text-ink' : 'bg-danger/10 text-danger'}`} role="status">
            <Icon name={aviso.ok ? 'check' : 'alert'} className="h-4 w-4 shrink-0" /> {aviso.texto}
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Últimos movimientos</h2>
        <DataTable
          columns={[
            { key: 'id_movimiento', label: 'ID' },
            { key: 'tipo_movimiento', label: 'Tipo' },
            { key: 'monto', label: 'Monto' },
            { key: 'concepto', label: 'Concepto' },
            { key: 'estado_pago', label: 'Estado' },
          ]}
          rows={movimientos}
        />
      </section>
    </div>
  )
}
