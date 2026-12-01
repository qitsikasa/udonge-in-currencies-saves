import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { tablaPorKey } from '../lib/catalog'
import DataTable from '../components/DataTable'
import ModalForm from '../components/ModalForm'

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
    let err
    if (editando) {
      ({ error: err } = await supabase.from(config.key).update(payload).eq(idField, editando[idField]))
    } else {
      ({ error: err } = await supabase.from(config.key).insert(payload))
    }
    if (err) { setError(err.message); return }
    setEditando(null)
    setCreando(false)
    await cargar()
  }

  const borrar = async (row) => {
    if (!window.confirm(`¿Borrar el registro #${row[idField]} de ${config.label}?`)) return
    const { error: err } = await supabase.from(config.key).delete().eq(idField, row[idField])
    if (err) setError(err.message)
    else await cargar()
  }

  return (
    <div className="space-y-6">
      <nav className="text-xs text-muted">
        <Link to="/" className="hover:underline">Inicio</Link> <span className="mx-1">›</span>
        Administrar Catálogos <span className="mx-1">›</span> <span className="text-ink">{config.label}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Vista de registro · {config.key}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{config.icon} {config.label}</h1>
          <p className="mt-2 text-sm text-muted">{config.description}</p>
        </div>
        <button type="button" className="btn-accent" onClick={() => setCreando(true)}>+ Nuevo registro</button>
      </div>

      {config.key === 'movimientos_dinero' && (
        <p className="rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent">
          💡 Para aportar/retirar con actualización atómica de saldos y metas, usa <Link className="font-bold underline" to="/movimientos">Mover Dinero</Link>. Este CRUD es solo administración directa.
        </p>
      )}

      {error && <p className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{error}</p>}

      {cargando ? (
        <p className="text-sm text-muted">Cargando registros…</p>
      ) : (
        <DataTable columns={config.columns} rows={rows} onEdit={setEditando} onDelete={borrar} />
      )}

      {(creando || editando) && (
        <ModalForm
          title={editando ? `Editar ${config.label} #${editando[idField]}` : `Nuevo registro en ${config.label}`}
          fields={config.fields}
          initial={editando}
          onSubmit={guardar}
          onClose={() => { setCreando(false); setEditando(null) }}
        />
      )}
    </div>
  )
}
