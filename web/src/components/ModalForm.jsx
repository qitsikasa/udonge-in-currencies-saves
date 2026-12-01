import { useState } from 'react'

const valorInicial = (fields, initial) => {
  const out = {}
  fields.forEach((f) => {
    const valor = initial?.[f.name]
    out[f.name] = valor === null || valor === undefined ? (f.default ?? '') : valor
  })
  return out
}

export default function ModalForm({ title, fields, initial, onSubmit, onClose }) {
  const [values, setValues] = useState(() => valorInicial(fields, initial))
  const [error, setError] = useState('')

  const change = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  const submit = (e) => {
    e.preventDefault()
    const faltante = fields.find((f) => f.required && (values[f.name] === '' || values[f.name] === null))
    if (faltante) {
      setError(`El campo "${faltante.label}" es obligatorio.`)
      return
    }
    const payload = {}
    fields.forEach((f) => {
      let v = values[f.name]
      if (f.type === 'number' && v !== '' && v !== null) v = Number(v)
      if ((v === '' || v === null) && !f.required) v = null
      payload[f.name] = v
    })
    onSubmit(payload)
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true">
      <form onSubmit={submit} className="card max-h-[90vh] w-full max-w-xl overflow-y-auto">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="btn-ghost px-3 py-1" aria-label="Cerrar">✕</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <label key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <span className="label">{f.label}{f.required && ' *'}</span>
              {f.type === 'select' ? (
                <select className="input" value={values[f.name] ?? ''} onChange={(e) => change(f.name, e.target.value)}>
                  <option value="">— Selecciona —</option>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === 'boolean' ? (
                <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--c-accent))]" checked={Boolean(values[f.name])} onChange={(e) => change(f.name, e.target.checked)} />
              ) : f.type === 'textarea' ? (
                <textarea className="input min-h-24" value={values[f.name] ?? ''} onChange={(e) => change(f.name, e.target.value)} />
              ) : (
                <input className="input" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} step={f.step} value={values[f.name] ?? ''} onChange={(e) => change(f.name, e.target.value)} />
              )}
            </label>
          ))}
        </div>
        {error && <p className="mt-4 rounded-lg bg-danger/15 px-3 py-2 text-sm text-danger">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-accent">Guardar</button>
        </div>
      </form>
    </div>
  )
}
