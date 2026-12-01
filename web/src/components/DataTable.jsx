import { money } from '../lib/movements'

function celda(columna, valor) {
  if (valor === null || valor === undefined || valor === '') return <span className="text-muted">—</span>
  if (typeof valor === 'boolean') {
    return <span className={`badge ${valor ? 'bg-ok/20 text-ok' : 'bg-muted/20 text-muted'}`}>{valor ? 'Sí' : 'No'}</span>
  }
  if (columna === 'tipo_cuenta' || columna === 'tipo_alcance' || columna === 'tipo_movimiento') {
    const compartida = valor === 'COMPARTIDA' || valor === 'GRUPAL'
    return <span className={`badge ${compartida ? 'bg-accent/20 text-accent' : 'bg-muted/20 text-ink'}`}>{valor}</span>
  }
  if (columna.includes('saldo') || columna.includes('monto') || columna.includes('aportado') || columna.includes('retirado') || columna.includes('balance') || columna === 'total' || columna === 'total_combinado') {
    return <span className="font-semibold tabular-nums">{money(valor)}</span>
  }
  return String(valor)
}

export default function DataTable({ columns, rows, onEdit, onDelete, emptyMessage = 'Aún no hay registros, crea el primero' }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="card text-center text-sm text-muted">
        <div className="mb-2 text-3xl">🌱</div>
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-muted/20">
      <table className="tabla">
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key || c.name}>{c.label}</th>)}
            {(onEdit || onDelete) && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${columns[0]?.key || columns[0]?.name}-${row[columns[0]?.key || columns[0]?.name] ?? i}`}>
              {columns.map((c) => <td key={c.key || c.name}>{celda(c.key || c.name, row[c.key || c.name])}</td>)}
              {(onEdit || onDelete) && (
                <td>
                  <div className="flex gap-2">
                    {onEdit && <button type="button" className="text-xs font-semibold text-accent hover:underline" onClick={() => onEdit(row)}>Editar</button>}
                    {onDelete && <button type="button" className="text-xs font-semibold text-danger hover:underline" onClick={() => onDelete(row)}>Borrar</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
