import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { tablaPorKey } from '../lib/catalog'
import DataTable from '../components/DataTable'
import ModalForm from '../components/ModalForm'
import Icon from '../components/Icon'

export default function Crud() {
  const { tabla } = useParams()
  const config = tablaPorKey(tabla)
  const [rows, setRows] = useState([])
  const [editando, setEditando] = useState(null)
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const idField = config?.columns[0]?.name

  const cargar = useCallback(async () => {
    if (!config) return
    setCargando(true)
    const { data, error: err } = await supabase.from(config.key).select('*').order(idField)
    if (err) setError(err.message)
    else { setRows(data || []); setError('') }
    setCargando(false)
  }, [config, idField])

  useEffect(() => { cargar() }, [cargar])

  if (!config) return <Navigate to="/" replace />

  const guardar = async (payload) => {
    if (config.key === 'cuentas_ahorro') {
      const t = payload.tipo_cuenta
      if (t === 'PERSONAL' && (!payload.id_usuario || payload.id_grupo)) {
        setError('Una cuenta PERSONAL requiere id_usuario y no debe tener id_grupo.')
        return
      }
      if (t === 'COMPARTIDA' && (!payload.id_grupo || payload.id_usuario)) {
        setError('Una cuenta COMPARTIDA requiere id_grupo y no debe tener id_usuario.')
        return
      }
    }
    let err
    if (editando) ({ error: err } = await supabase.from(config.key).update(payload).eq(idField, editando[idField]))
    else ({ error: err } = await supabase.from(config.key).insert(payload))
    if (err) { setError(err.message); return }
    setEditando(null); setCreando(false); await cargar()
  }

  const borrar = async (row) => {
    if (!window.confirm(`¿Borrar el registro #${row[idField]} de ${config.label}?`)) return
    const { error: err } = await supabase.from(config.key).delete().eq(idField, row[idField])
    if (err) setError(err.message)
    else await cargar()
  }

  return (
    <div className="space-y-6">
      <nav className="text-xs text-muted" aria-label="Ruta de navegación">
        <Link to="/" className="underline underline-offset-4">Inicio</Link>
        <span className="mx-2">/</span> Administrar <span className="mx-2">/</span> <span className="text-ink">{config.label}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Icon name={config.glyph} className="h-6 w-6 text-muted" /> {config.label}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{config.description}</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setCreando(true)}>
          <Icon name="plus" className="h-4 w-4" /> Nuevo registro
        </button>
      </div>

      {config.key === 'movimientos_dinero' && (
        <p className="rounded-lg border border-blue/40 bg-bluesoft px-4 py-3 text-sm text-ink">
          Para aportes y retiros con actualización atómica usa <Link className="font-semibold underline underline-offset-4" to="/movimientos">Mover dinero</Link>. Esta vista es solo administración directa.
        </p>
      )}
      {error && <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {cargando ? <p className="text-sm text-muted">Cargando registros…</p> : (
        <DataTable columns={config.columns} rows={rows} onEdit={setEditando} onDelete={borrar} />
      )}

      {(creando || editando) && (
        <ModalForm
          title={editando ? `Editar ${config.label} #${editando[idField]}` : `Nuevo registro en ${config.label}`}
          fields={config.fields} initial={editando} onSubmit={guardar}
          onClose={() => { setCreando(false); setEditando(null) }}
        />
      )}
    </div>
  )
}
