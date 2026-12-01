import Icon from './Icon'

// Una funda del archivador: lengüeta, cifra, regla de llenado y prueba al pie.
export default function Sleeve({ tab, tone = 'blue', title, amount, fill = 0, detail, icon, action, id }) {
  const toneClass = tone === 'pink' ? 'sleeve-tab-pink' : tone === 'ink' ? 'sleeve-tab-ink' : 'sleeve-tab-blue'
  const fillClass = tone === 'pink' ? 'bg-pink' : tone === 'ink' ? 'bg-ink' : 'bg-blue'
  const pct = Math.max(0, Math.min(100, Number(fill) || 0))

  return (
    <article className="sleeve" data-sleeve={id}>
      <span className={`sleeve-tab ${toneClass}`}>
        {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
        {tab}
      </span>
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      <p className="tabular mt-2 text-3xl font-bold tracking-tight text-ink">{amount}</p>
      <div className="fill-rule mt-4 w-full" role="img" aria-label={`Nivel de llenado: ${Math.round(pct)}%`}>
        <div className={fillClass} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="text-xs leading-relaxed text-muted">{detail}</p>
        <div className="shrink-0">{action}</div>
      </div>
    </article>
  )
}
