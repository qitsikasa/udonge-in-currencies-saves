import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useApp } from '../context/AppContext'
import { money, registrarMovimiento } from '../lib/movements'

const suma = (lista) => lista.reduce((acc, c) => acc + Number(c.saldo_actual || 0), 0)

function Barra({ porcentaje }) {
  return <div className="barra"><div style={{ width: `${Math.min(100, Math.max(0, Number(porcentaje) || 0))}%` }} /></div>
}

function TarjetaCofre({ titulo, icono, descripcion, total, color, insignia }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute inset-x-0 top-0 h-1 ${color}`} />
      <div className="flex items-start justify-between">
        <span className="text-3xl">{icono}</span>
        <span className="badge bg-muted/15 text-muted">{insignia}</span>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-muted">{titulo}</h3>
      <p className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{money(total)}</p>
      <p className="mt-2 text-xs text-muted">{descripcion}</p>
    </div>
  )
}

export default function Dashboard() {
  const { activeUserId, activeUser, etiquetaUsuario } = useApp()
  const [cuentas, setCuentas] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [miembros, setMiembros] = useState([])
  const [eventos, setEventos] = useState([])
  const [consolidado, setConsolidado] = useState(null)
  const [cuentaId, setCuentaId] = useState('')
  const [eventoId, setEventoId] = useState('')
  const [monto, setMonto] = useState('')
  const [concepto, setConcepto] = useState('')
  const [aviso, setAviso] = useState(null)
  const [loading, setLoading] = useState(false)

  const cargar = useCallback(async () => {
    const [c, u, m, e, v] = await Promise.all([
      supabase.from('cuentas_ahorro').select('*').order('id_cuenta'),
      supabase.from('usuarios').select('*').order('id_usuario'),
      supabase.from('miembros_grupo').select('*'),
      supabase.from('vw_reporte_progreso_eventos').select('*').order('fecha_evento'),
      supabase.from('vw_reporte_consolidado_saldos').select('*'),
    ])
    if (!c.error) setCuentas(c.data || [])
    if (!u.error) setUsuarios(u.data || [])
    if (!m.error) setMiembros(m.data || [])
    if (!e.error) setEventos(e.data || [])
    if (!v.error) setConsolidado(v.data || [])
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const gruposDelUsuario = miembros.filter((m) => m.id_usuario === activeUserId).map((m) => m.id_grupo)
  const personal = cuentas.filter((c) => c.tipo_cuenta === 'PERSONAL' && c.id_usuario === activeUserId)
  const otros = cuentas.filter((c) => c.tipo_cuenta === 'PERSONAL' && c.id_usuario !== activeUserId)
  const compartidas = cuentas.filter((c) => c.tipo_cuenta === 'COMPARTIDA' && gruposDelUsuario.includes(c.id_grupo))
  const total = suma(personal) + suma(compartidas)
  const filaConsolidada = consolidado?.find((r) => r.id_usuario === activeUserId)

  useEffect(() => {
    if (!cuentaId && personal.length) setCuentaId(String(personal[0].id_cuenta))
  }, [cuentas, activeUserId, cuentaId]) // eslint-disable-line react-hooks/exhaustive-deps

  const aportar = async () => {
    if (!cuentaId || !monto || Number(monto) <= 0) {
      setAviso({ ok: false, texto: 'Elige un cofre y escribe un monto mayor a 0.' })
      return
    }
    setLoading(true)
    const r = await registrarMovimiento({
      cuentaId, usuarioId: activeUserId, eventoId, tipo: 'APORTE',
      monto, concepto: concepto.trim() || 'Aporte rápido',
    })
    setAviso({ ok: r.ok, texto: r.message })
    if (r.ok) { setMonto(''); setConcepto(''); await cargar() }
    setLoading(false)
  }

  const proximos = eventos.filter((e) => e.estado !== 'COMPLETADO').slice(0, 3)

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-muted">Inicio · Cofres</p>
        <h1 className="mt-1 text-3xl font-extrabold">Hola, {etiquetaUsuario(activeUser)} 👋</h1>
        <p className="mt-2 text-sm text-muted">Tu dinero está separado por intención: lo tuyo, lo de él y lo nuestro. Sin mezclar, sin culpa.</p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <TarjetaCofre titulo="Tu Cofre Personal" icono="🪙" descripcion="Ahorro propio, sin culpa." total={filaConsolidada?.saldo_personal ?? suma(personal)} color="bg-accent" insignia="MÍO" />
        <TarjetaCofre titulo="Cofre de tu Pareja / Otros" icono="👥" descripcion="Transparencia individual del grupo." total={suma(otros)} color="bg-muted" insignia="OTROS" />
        <TarjetaCofre titulo="Nuestro Cofre Compartido" icono="🏯" descripcion="Meta de equipo del santuario." total={filaConsolidada?.saldo_compartido ?? suma(compartidas)} color="bg-ok" insignia="NUESTRO" />
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-3 border-accent/30">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Total combinado</p>
          <p className="text-2xl font-extrabold text-accent">{money(filaConsolidada?.total_combinado ?? total)}</p>
        </div>
        <Link to="/movimientos" className="btn-accent">Mover dinero →</Link>
      </div>

      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">⚡ Acción rápida en 5 segundos</h2>
          <span className="badge bg-accent/15 text-accent">3 toques máximo</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Cuenta (1 clic)</label>
            <select className="input" value={cuentaId} onChange={(e) => setCuentaId(e.target.value)}>
              <option value="">Elige un cofre…</option>
              {cuentas.map((c) => <option key={c.id_cuenta} value={c.id_cuenta}>{c.nombre_cuenta} · {c.tipo_cuenta}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Meta (opcional)</label>
            <select className="input" value={eventoId} onChange={(e) => setEventoId(e.target.value)}>
              <option value="">Sin meta específica</option>
              {eventos.map((e) => <option key={e.id_evento} value={e.id_evento}>{e.titulo}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <span className="label">Monto rápido</span>
            <div className="flex flex-wrap items-center gap-2">
              {[10, 20, 50].map((n) => (
                <button key={n} type="button" className="btn-ghost" onClick={() => setMonto(String(n))}>+{n}</button>
              ))}
              <input className="input max-w-40" type="number" min="0.01" step="0.01" placeholder="Otro monto" value={monto} onChange={(e) => setMonto(e.target.value)} />
              <button type="button" className="btn-accent" disabled={loading} onClick={aportar}>{loading ? 'Guardando…' : 'Añadir aporte'}</button>
            </div>
            <input className="input mt-3" type="text" placeholder="Concepto (opcional)" value={concepto} onChange={(e) => setConcepto(e.target.value)} />
          </div>
        </div>
        {aviso && <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${aviso.ok ? 'bg-ok/15 text-ok' : 'bg-danger/15 text-danger'}`}>{aviso.texto}</p>}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">🎯 Próximas metas</h2>
          <Link to="/eventos" className="text-sm font-semibold text-accent hover:underline">Ver todas →</Link>
        </div>
        {proximos.length === 0 ? (
          <div className="card text-center text-sm text-muted">🌱 Aún no hay metas, crea la primero.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {proximos.map((e) => (
              <div key={e.id_evento} className="card">
                <span className={`badge ${e.es_fecha_tentativa ? 'bg-muted/20 text-muted' : 'bg-accent/20 text-accent'}`}>
                  {e.es_fecha_tentativa ? 'Fecha tentativa' : 'Fecha fija'}
                </span>
                <h3 className="mt-3 font-bold">{e.titulo}</h3>
                <p className="mt-1 text-xs text-muted">{e.fecha_evento} · faltan {money(e.monto_faltante)}</p>
                <div className="mt-3"><Barra porcentaje={e.porcentaje_avance} /></div>
                <p className="mt-2 text-xs text-muted">{Number(e.porcentaje_avance).toFixed(0)}% · ritmo {money(e.ahorro_sugerido_semanal)}/semana</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EXTENSION_HOOK (Fase 5): widget "Cápsula de Recuerdos" desde
          recordatorios_y_notas. Añadir aquí una tarjeta aleatoria sin tocar
          las 3 tarjetas de contabilidad mental ni la acción rápida. */}
    </div>
  )
}
