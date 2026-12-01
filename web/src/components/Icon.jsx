// Iconos dibujados en SVG con un mismo grosor de trazo. Sin emoji.
const paths = {
  home: 'M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5M9.5 20v-6h5v6',
  transfer: 'M4 8h15M16 5l3 3-3 3M20 16H5M8 13l-3 3 3 3',
  target: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20c0-3.5 3-6 7-6s7 2.5 7 6',
  users: 'M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19c0-3 2.7-5 6.5-5s6.5 2 6.5 5M16 5.5a3.5 3.5 0 0 1 0 6.5M17 14c2.6.5 4.5 2.3 4.5 5',
  wallet: 'M3 7.5A2.5 2.5 0 0 1 5.5 5H19v14H5.5A2.5 2.5 0 0 1 3 16.5v-9ZM3 8h16M15.5 12.5h2',
  tag: 'M4 4h7l9 9-7 7-9-9V4ZM8 8h.01',
  note: 'M6 3h9l4 4v14H6V3ZM15 3v4h4M9 12h7M9 16h5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M4 12.5 9.5 18 20 6.5',
  alert: 'M12 4 2.8 20h18.4L12 4ZM12 10v4M12 17h.01',
  chevron: 'M6 9l6 6 6-6',
  arrow: 'M4 12h15M14 7l5 5-5 5',
  close: 'M5 5l14 14M19 5 5 19',
  save: 'M5 3h11l3 3v15H5V3ZM8 3v6h8V3M8 21v-7h8v7',
  pill: 'M8 5h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8ZM8 13h8a4 4 0 0 1 0 8H8a4 4 0 0 1 0-8Z',
}

export default function Icon({ name, className = 'h-5 w-5', strokeWidth = 1.75 }) {
  const d = paths[name] || paths.pill
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
