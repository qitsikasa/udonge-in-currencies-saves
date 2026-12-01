import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'
import { money, registrarMovimiento } from '../lib/movements'
import Icon from '../components/Icon'
import Sleeve from '../components/Sleeve'

const suma = (lista) => lista.reduce((acc, c) => acc + Number(c.saldo_actual || 0), 0)

export default function Dashboard() {
  const { activeUserId, activeUser, etiquetaUsuario, cuentaActivaId, setCuentaActivaId } = useApp()
  const [cuentas, setCuentas] = useState([])
  const [miembros, setMiembros] = useState([])
  const [movimientos, setMovimientos] = useState([])
  const [eventos, setEventos] = useState([])
  const [consolidado, setConsolidado] = useState([])
  const [eventoId, setEventoId] = useState('')
  const [monto, setMonto] = useState('')
  const [concepto, setConcepto] = useState('')
  const [aviso, setAviso] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const cargar = useCallback(async () => {
    const [c, m, mv, e, v] = await Promise.all([
      supabase.from('cuentas_ahorro').select('*').order('id_cuenta'),
      supabase.from('miembros_grupo').select('*'),
      supabase.from('movimientos_dinero').select('*').order('fecha_movimiento', { ascending: false }).limit(20),
      supabase.from('vw_reporte_progreso_eventos').select('*').order('fecha_evento'),
      supabase.from('vw_reporte_consolidado_saldos').select('*'),
    ])
    const fallo = [c, m, mv, e, v].find((r) => r.error)
    setError(fallo ? 'No se pudieron cargar los datos. Revisa la conexión e inténtalo de nuevo.' : '')
    if (!c.error) setCuentas(c.data || [])
    if (!m.error) setMiembros(m.data || [])
    if (!mv.error) setMovimientos(mv.data || [])
    if (!e.error) setEventos(e.data || [])
    if (!v.error) setConsolidado(v.data || [])
  }, [])

  useEffect(() => { cargar() }, [cargar, activeUserId])

  const grupos = miembros.filter((m) => m.id_usuario === activeUserId).map((m) => m.id_grupo)
  const personal = cuentas.filter((c) => c.tipo_cuenta === 'PERSONAL' && c.id_usuario === activeUserId)
  const otros = cuentas.filter((c) => c.tipo_cuenta === 'PERSONAL' && c.id_usuario !== activeUserId)
  const compartidas = cuentas.filter((c) => c.tipo_cuenta === 'COMPARTIDA' && grupos.includes(c.id_grupo))
  const cuentaActiva = cuentas.find((c) => String(c.id_cuenta) === String(cuentaActivaId))
  const fila = consolidado.find((r) => r.id_usuario === activeUserId)
  const total = fila?.total_combinado ?? suma(personal) + suma(compartidas)

  useEffect(() => {
    if (!cuentaActivaId && personal.length) setCuentaActivaId(String(personal[0].id_cuenta))
  }, [cuentas, activeUserId, cuentaActivaId, setCuentaActivaId]) // eslint-disable-line react-hooks/exhaustive-deps

  const objetivoDe = (cuenta) => eventos
    .filter((e) => e.id_cuenta === cuenta?.id_cuenta)
    .reduce((a, e) => a + Number(e.monto_objetivo || 0), 0)

  const nivel = (cuenta) => {
    const objetivo = objetivoDe(cuenta)
    return objetivo > 0 ? (Number(cuenta.saldo_actual) / objetivo) * 100 : 0
  }

  const ultimoDe = (cuenta) => movimientos.find((m) => m.id_cuenta === cuenta?.id_cuenta)

  const aportar = async () => {
    if (!cuentaActivaId || !monto || Number(monto) <= 0) {
      setAviso({ ok: false, texto: 'Elige un cofre y escribe un monto mayor a 0.' })
      return
    }
    setLoading(true)
    const r = await registrarMovimiento({
      cuentaId: cuentaActivaId, usuarioId: activeUserId, eventoId, tipo: 'APORTE',
      monto, concepto: concepto.trim() || 'Aporte rápido',
    })
    setAviso({ ok: r.ok, texto: r.message })
    if (r.ok) { setMonto(''); setConcepto(''); await cargar() }
    setLoading(false)
  }

  const proximos = eventos.filter((e) => e.estado !== 'COMPLETADO').slice(0, 3)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Buen día, {activeUser.nombre}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Tres cofres con dueño claro: el tuyo, el de la otra persona y el que construyen juntos. Nada se mezcla sin etiqueta.
          </p>
        </div>
        <p className="tabular text-sm text-muted">Total combinado <span className="ml-2 text-xl font-bold text-ink">{money(total)}</span></p>
      </div>

      <section className="rounded-xl border border-blue/50 bg-bluesoft px-5 py-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="min-w-52 flex-1">
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <label className="label mb-0" htmlFor="cuenta-cofre">Cofre activo</label>
              {cuentaActiva && (
                <span className="tabular text-xs font-semibold text-ink">Saldo {money(cuentaActiva.saldo_actual)}</span>
              )}
            </div>
            <select id="cuenta-cofre" className="input" value={cuentaActivaId} onChange={(e) => {
              setCuentaActivaId(e.target.value); setEventoId(''); setAviso(null)
            }}>
              <option value="">Elige un cofre…</option>
              {cuentas.length === 0 && <option value="">Aún no hay cofres creados</option>}
              {cuentas.map((c) => <option key={c.id_cuenta} value={c.id_cuenta}>{c.nombre_cuenta} · {c.tipo_cuenta}</option>)}
            </select>
          </div>
          <div className="min-w-52 flex-1">
            <label className="label" htmlFor="meta-cofre">Meta (opcional)</label>
            <select id="meta-cofre" className="input" value={eventoId} onChange={(e) => setEventoId(e.target.value)}>
              <option value="">Sin meta específica</option>
              {eventos.filter((e) => !cuentaActivaId || e.id_cuenta === Number(cuentaActivaId)).map((e) => (
                <option key={e.id_evento} value={e.id_evento}>{e.titulo}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <span className="label">Monto</span>
              <div className="flex gap-2">
                {[10, 20, 50].map((n) => (
                  <button key={n} type="button" className="chip" onClick={() => setMonto(String(n))}>+{n}</button>
                ))}
                <input className="input w-28" type="number" min="0.01" step="0.01" placeholder="Otro" value={monto} onChange={(e) => setMonto(e.target.value)} aria-label="Monto" />
              </div>
            </div>
            <button type="button" data-action="aporte" className="btn-primary" disabled={loading} onClick={aportar}>
              <Icon name="plus" className="h-4 w-4" /> {loading ? 'Guardando…' : 'Añadir ahorro'}
            </button>
          </div>
        </div>
        <input className="input mt-3 max-w-md" type="text" placeholder="Concepto (opcional)" value={concepto} onChange={(e) => setConcepto(e.target.value)} aria-label="Concepto" />
        {cuentaActiva && (
          <p className="mt-3 text-xs text-muted">
            Opera <strong className="text-ink">{etiquetaUsuario(activeUser)}</strong> · cofre <strong className="text-ink">{cuentaActiva.tipo_cuenta}</strong>
            {' '}· {cuentaActiva.tipo_cuenta === 'COMPARTIDA' ? 'del grupo' : cuentaActiva.id_usuario === activeUserId ? 'tuyo' : 'de otro usuario'}
          </p>
        )}
        {error && <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error} <button type="button" className="underline" onClick={cargar}>Reintentar</button></p>}
        {aviso && (
          <p className={`step-in mt-3 flex items-center gap-2 text-sm font-medium ${aviso.ok ? 'text-ok' : 'text-danger'}`} role="status">
            <Icon name={aviso.ok ? 'check' : 'alert'} className="h-4 w-4" /> {aviso.texto}
          </p>
        )}
      </section>

      {personal.length === 0 && otros.length === 0 && compartidas.length === 0 && (
        <div className="rounded-lg border border-dashed border-line bg-card px-5 py-8 text-sm text-muted">
          Aún no tienes cofres. Crea el primero en <Link to="/admin/cuentas_ahorro" className="font-semibold text-ink underline underline-offset-4">Administrar → Cuentas</Link> y vuelve aquí.
        </div>
      )}

      <section className="grid gap-5 md:grid-cols-3">
        {personal[0] && (
          <Sleeve id="personal" tab="Mío · Personal" tone="blue" icon="wallet"
            title="Tu cofre personal" amount={money(fila?.saldo_personal ?? suma(personal))} fill={nivel(personal[0])}
            detail={`Último: ${ultimoDe(personal[0])?.concepto || 'sin movimientos'}`}
            action={<button type="button" className="btn-quiet whitespace-nowrap px-0 text-xs font-semibold text-ink" onClick={() => setCuentaActivaId(String(personal[0].id_cuenta))}>Usar este <Icon name="arrow" className="h-3.5 w-3.5" /></button>} />
        )}
        {otros[0] && (
          <Sleeve id="pareja" tab="Él · Personal" tone="pink" icon="user"
            title="Cofre de la otra persona" amount={money(suma(otros))} fill={nivel(otros[0])}
            detail={`${otros[0].nombre_cuenta} · saldo visible para ambos`}
            action={<button type="button" className="btn-quiet whitespace-nowrap px-0 text-xs font-semibold text-ink" onClick={() => setCuentaActivaId(String(otros[0].id_cuenta))}>Usar este <Icon name="arrow" className="h-3.5 w-3.5" /></button>} />
        )}
        {compartidas[0] && (
          <Sleeve id="compartido" tab="Nuestro · Compartido" tone="ink" icon="users"
            title="Cofre del Santuario" amount={money(fila?.saldo_compartido ?? suma(compartidas))} fill={nivel(compartidas[0])}
            detail={`Último: ${ultimoDe(compartidas[0])?.concepto || 'sin movimientos'}`}
            action={<button type="button" className="btn-quiet whitespace-nowrap px-0 text-xs font-semibold text-ink" onClick={() => setCuentaActivaId(String(compartidas[0].id_cuenta))}>Usar este <Icon name="arrow" className="h-3.5 w-3.5" /></button>} />
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Próximas metas</h2>
          <Link to="/eventos" className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline underline-offset-4">Ver todas <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        {proximos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line bg-card px-5 py-8 text-sm text-muted">Aún no hay metas. Crea la primera en Eventos y metas.</p>
        ) : (
          <div className="divide-y divide-line rounded-lg border border-line bg-card">
            {proximos.map((e) => (
              <div key={e.id_evento} className="flex flex-wrap items-center gap-4 px-4 py-3">
                <span className={`badge ${e.es_fecha_tentativa ? 'bg-pinksoft text-ink' : 'bg-bluesoft text-ink'}`}>
                  {e.es_fecha_tentativa ? 'Fecha tentativa' : 'Fecha fija'}
                </span>
                <span className="min-w-40 font-semibold">{e.titulo}</span>
                <span className="text-xs text-muted">{e.fecha_evento}</span>
                <div className="ml-auto flex min-w-0 flex-wrap items-center gap-3 md:min-w-64 md:flex-nowrap md:shrink-0">
                  <div className="fill-rule w-28 shrink-0"><div className={e.es_fecha_tentativa ? 'bg-pink' : 'bg-blue'} style={{ width: `${Math.min(100, Number(e.porcentaje_avance) || 0)}%` }} /></div>
                  <span className="tabular text-xs text-muted md:whitespace-nowrap">{Number(e.porcentaje_avance).toFixed(0)}% · faltan {money(e.monto_faltante)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EXTENSION_HOOK (Fase 5): añadir aquí la cápsula de recuerdos desde
          recordatorios_y_notas sin tocar las tres fundas ni la banda de acción. */}
    </div>
  )
}
