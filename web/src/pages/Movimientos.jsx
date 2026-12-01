import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'
import { money, registrarMovimiento } from '../lib/movements'
import DataTable from '../components/DataTable'

export default function Movimientos() {
  const { activeUserId, etiquetaUsuario } = useApp()
  const [cuentas, setCuentas] = useState([])
  const [eventos, setEventos] = useState([])
  const [movimientos, setMovimientos] = useState([])
  const [cuentaId, setCuentaId] = useState('')
  const [eventoId, setEventoId] = useState('')
  const [monto, setMonto] = useState('')
  const [concepto, setConcepto] = useState('')
  const [aviso, setAviso] = useState(null)
  const [loading, setLoading] = useState(false)

  const cargar = useCallback(async () => {
    const [c, e, m] = await Promise.all([
      supabase.from('cuentas_ahorro').select('*').order('id_cuenta'),
      supabase.from('eventos_y_metas').select('id_evento,titulo').order('id_evento'),
      supabase.from('movimientos_dinero').select('*').order('fecha_movimiento', { ascending: false }).limit(8),
    ])
    if (!c.error) setCuentas(c.data || [])
    if (!e.error) setEventos(e.data || [])
    if (!m.error) setMovimientos(m.data || [])
  }, [])

  useEffect(() => { cargar() }, [cargar])

  useEffect(() => {
    if (!cuentaId && cuentas.length) setCuentaId(String(cuentas[0].id_cuenta))
  }, [cuentas, cuentaId])

  const enviar = async (tipo) => {
    if (!cuentaId || !monto || Number(monto) <= 0) {
      setAviso({ ok: false, texto: 'Elige un cofre y escribe un monto mayor a 0.' })
      return
    }
    setLoading(true)
    const r = await registrarMovimiento({
      cuentaId, usuarioId: activeUserId, eventoId, tipo, monto,
      concepto: concepto.trim() || (tipo === 'APORTE' ? 'Aporte desde la web' : 'Retiro desde la web'),
    })
    setAviso({ ok: r.ok, texto: r.message })
    if (r.ok) { setMonto(''); setConcepto(''); await cargar() }
    setLoading(false)
  }

  const cuenta = cuentas.find((c) => String(c.id_cuenta) === String(cuentaId))

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-muted">Mover Dinero · Transacción atómica</p>
        <h1 className="mt-1 text-3xl font-extrabold">Mover dinero</h1>
        <p className="mt-2 text-sm text-muted">
          Operando como <span className="font-semibold text-accent">{etiquetaUsuario({ id_usuario: activeUserId, nombre: '' })}</span>.
          Cada movimiento actualiza el saldo y la meta de forma atómica; si algo falla, nada se guarda.
        </p>
      </div>

      <section className="card">
        <h2 className="mb-5 text-lg font-bold">¿A dónde va el dinero?</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Cofre</label>
            <select className="input" value={cuentaId} onChange={(e) => setCuentaId(e.target.value)}>
              <option value="">Elige un cofre…</option>
              {cuentas.map((c) => (
                <option key={c.id_cuenta} value={c.id_cuenta}>
                  {c.nombre_cuenta} · {c.tipo_cuenta} · {money(c.saldo_actual)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Meta (opcional)</label>
            <select className="input" value={eventoId} onChange={(e) => setEventoId(e.target.value)}>
              <option value="">Sin meta específica</option>
              {eventos.map((e) => <option key={e.id_evento} value={e.id_evento}>{e.titulo}</option>)}
            </select>
          </div>
        </div>

        {cuenta && (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className={`badge ${cuenta.tipo_cuenta === 'COMPARTIDA' ? 'bg-accent/20 text-accent' : 'bg-muted/20 text-ink'}`}>
              {cuenta.tipo_cuenta === 'COMPARTIDA' ? '🤝 Nuestro (compartida)' : '🪙 Mío (personal)'}
            </span>
            <span className="text-muted">Saldo disponible: <b className="text-ink">{money(cuenta.saldo_actual)}</b></span>
          </div>
        )}

        <div className="mt-6">
          <span className="label">Monto rápido</span>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 20, 50].map((n) => (
              <button key={n} type="button" className="btn-ghost" onClick={() => setMonto(String(n))}>+{n}</button>
            ))}
            <input className="input max-w-44" type="number" min="0.01" step="0.01" placeholder="Monto" value={monto} onChange={(e) => setMonto(e.target.value)} />
            <input className="input max-w-72" type="text" placeholder="Concepto" value={concepto} onChange={(e) => setConcepto(e.target.value)} />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" className="btn-accent w-full py-4 text-base" disabled={loading} onClick={() => enviar('APORTE')}>
            {loading ? 'Procesando…' : '+ Añadir Ahorro (APORTE)'}
          </button>
          <button type="button" className="btn-danger w-full py-4 text-base" disabled={loading} onClick={() => enviar('RETIRO')}>
            {loading ? 'Procesando…' : '− Retirar Dinero (RETIRO)'}
          </button>
        </div>

        {aviso && (
          <div className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${aviso.ok ? 'bg-ok/15 text-ok' : 'bg-danger/15 text-danger'}`}>
            {aviso.ok ? '🎉 ' : '🛡️ '}{aviso.texto}
          </div>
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
          emptyMessage="Aún no hay movimientos, crea el primero."
        />
      </section>
    </div>
  )
}
