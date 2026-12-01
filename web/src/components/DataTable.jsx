import Icon from './Icon'

const COLUMNAS_MONETARIAS = new Set([
  'saldo_actual', 'monto', 'total_aportado', 'total_retirado', 'balance_neto',
  'total_combinado', 'saldo_personal', 'saldo_compartido', 'monto_faltante',
  'monto_objetivo', 'monto_acumulado', 'ahorro_sugerido_semanal', 'total',
])
const dinero = (columna) => COLUMNAS_MONETARIAS.has(columna)

function celda(columna, valor) {
  if (valor === null || valor === undefined || valor === '') return <span className="text-muted">—</span>
  if (typeof valor === 'boolean') {
    return <span className={`badge ${valor ? 'bg-bluesoft text-ink' : 'bg-line/50 text-muted'}`}>{valor ? 'Sí' : 'No'}</span>
  }
  if (['tipo_cuenta', 'tipo_alcance', 'tipo_movimiento'].includes(columna)) {
    const compartida = ['COMPARTIDA', 'GRUPAL'].includes(valor)
    return <span className={`badge ${compartida ? 'bg-pinksoft text-ink' : 'bg-bluesoft text-ink'}`}>{valor}</span>
  }
  if (dinero(columna)) {
    return <span className="tabular font-semibold">{new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(Number(valor))}</span>
  }
  return String(valor)
}

export default function DataTable({ columns, rows, onEdit, onDelete, emptyMessage = 'Aún no hay registros. Crea el primero.' }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-line bg-paper px-5 py-8 text-sm text-muted">
        <Icon name="note" className="h-5 w-5 shrink-0" />
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-paper">
            {columns.map((c) => <th key={c.key || c.name} className="whitespace-nowrap border-b border-line px-3 py-2.5 text-xs font-semibold text-muted">{c.label}</th>)}
            {(onEdit || onDelete) && <th className="border-b border-line px-3 py-2.5 text-xs font-semibold text-muted">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${columns[0]?.key || columns[0]?.name}-${row[columns[0]?.key || columns[0]?.name] ?? i}`} className="hover:bg-paper/70">
              {columns.map((c) => <td key={c.key || c.name} className="border-b border-line/70 px-3 py-2.5">{celda(c.key || c.name, row[c.key || c.name])}</td>)}
              {(onEdit || onDelete) && (
                <td className="border-b border-line/70 px-3 py-2.5">
                  <div className="flex gap-3">
                    {onEdit && <button type="button" className="text-xs font-semibold text-ink underline underline-offset-4" onClick={() => onEdit(row)}>Editar</button>}
                    {onDelete && <button type="button" className="text-xs font-semibold text-danger underline underline-offset-4" onClick={() => onDelete(row)}>Borrar</button>}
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
