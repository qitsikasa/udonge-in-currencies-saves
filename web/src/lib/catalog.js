// Configuración declarativa de las 8 tablas obligatorias de la rúbrica.
// El mismo catálogo alimenta el menú "Administrar Catálogos", el CRUD genérico
// y los formularios. NO incluye tablas ajenas al proyecto (p. ej. contador_remilia).

const id = (name, label) => ({ name, label, type: 'readonly', key: true })
const txt = (name, label, required = false, extra = {}) => ({ name, label, type: 'text', required, ...extra })
const num = (name, label, required = false, extra = {}) => ({ name, label, type: 'number', required, ...extra })
const date = (name, label, required = false, extra = {}) => ({ name, label, type: 'date', required, ...extra })
const bool = (name, label, extra = {}) => ({ name, label, type: 'boolean', ...extra })
const area = (name, label, extra = {}) => ({ name, label, type: 'textarea', ...extra })
const sel = (name, label, options) => ({ name, label, type: 'select', options })

export const CATALOGO = [
  {
    key: 'usuarios',
    label: 'Usuarios',
    glyph: 'user',
    description: 'Personas que operan los cofres (pareja/grupo).',
    columns: [id('id_usuario', 'ID'), txt('nombre', 'Nombre', true), txt('alias_discord', 'Alias Discord'), txt('email', 'Email')],
    fields: [txt('nombre', 'Nombre', true), txt('alias_discord', 'Alias Discord'), txt('email', 'Email')],
  },
  {
    key: 'grupos_ahorro',
    label: 'Grupos',
    glyph: 'grid',
    description: 'Grupos de ahorro, p. ej. Santuario Teyvat-Gensokyo.',
    columns: [id('id_grupo', 'ID'), txt('nombre_grupo', 'Grupo', true), area('descripcion', 'Descripción')],
    fields: [txt('nombre_grupo', 'Nombre del grupo', true), area('descripcion', 'Descripción')],
  },
  {
    key: 'miembros_grupo',
    label: 'Miembros',
    glyph: 'users',
    description: 'Quién pertenece a cada grupo y con qué rol.',
    columns: [id('id_miembro', 'ID'), num('id_grupo', 'Grupo', true), num('id_usuario', 'Usuario', true), txt('rol', 'Rol')],
    fields: [num('id_grupo', 'ID del grupo', true), num('id_usuario', 'ID del usuario', true), { ...sel('rol', 'Rol', ['LIDER', 'MIEMBRO', 'ADMIN']), required: true }],
  },
  {
    key: 'cuentas_ahorro',
    label: 'Cuentas',
    glyph: 'wallet',
    description: 'Cofres PERSONALES y COMPARTIDOS con su saldo.',
    columns: [id('id_cuenta', 'ID'), txt('nombre_cuenta', 'Cuenta', true), txt('tipo_cuenta', 'Tipo'), num('saldo_actual', 'Saldo', true), txt('estado', 'Estado')],
    fields: [
      txt('nombre_cuenta', 'Nombre de la cuenta', true),
      { ...sel('tipo_cuenta', 'Tipo de cuenta', ['PERSONAL', 'COMPARTIDA']), required: true },
      num('id_usuario', 'ID usuario (solo PERSONAL)'),
      num('id_grupo', 'ID grupo (solo COMPARTIDA)'),
      num('saldo_actual', 'Saldo inicial', false, { default: 0, step: '0.01' }),
      txt('moneda', 'Moneda', false, { default: 'USD' }),
      { ...sel('estado', 'Estado', ['ACTIVA', 'INACTIVA', 'CERRADA']), required: true },
    ],
  },
  {
    key: 'categorias_financieras',
    label: 'Categorías',
    glyph: 'tag',
    description: 'Clasificación de metas y movimientos.',
    columns: [id('id_categoria', 'ID'), txt('nombre', 'Categoría', true), txt('tipo_alcance', 'Alcance')],
    fields: [txt('nombre', 'Nombre', true), { ...sel('tipo_alcance', 'Alcance', ['PERSONAL', 'GRUPAL', 'AMBOS']), required: true }, area('descripcion', 'Descripción')],
  },
  {
    key: 'eventos_y_metas',
    label: 'Eventos/Metas',
    glyph: 'target',
    description: 'Viajes y metas con fecha, objetivo y progreso.',
    columns: [id('id_evento', 'ID'), txt('titulo', 'Título', true), date('fecha_evento', 'Fecha'), txt('estado', 'Estado')],
    fields: [
      txt('titulo', 'Título', true),
      area('descripcion', 'Descripción'),
      date('fecha_evento', 'Fecha', true),
      bool('es_fecha_tentativa', 'Fecha tentativa'),
      num('monto_objetivo', 'Monto objetivo', true, { step: '0.01' }),
      num('id_cuenta', 'ID cuenta', true),
      num('id_categoria', 'ID categoría', true),
      { ...sel('estado', 'Estado', ['PENDIENTE', 'COMPLETADO', 'CANCELADO']), required: true },
    ],
  },
  {
    key: 'movimientos_dinero',
    label: 'Movimientos',
    glyph: 'transfer',
    description: 'Tabla financiera principal: APORTES y RETIROS (transacción atómica).',
    columns: [id('id_movimiento', 'ID'), num('id_cuenta', 'Cuenta', true), txt('tipo_movimiento', 'Tipo'), num('monto', 'Monto', true), txt('concepto', 'Concepto')],
    fields: [
      num('id_cuenta', 'ID cuenta', true),
      num('id_usuario', 'ID usuario', true),
      num('id_evento', 'ID evento (opcional)'),
      { ...sel('tipo_movimiento', 'Tipo', ['APORTE', 'RETIRO']), required: true },
      num('monto', 'Monto', true, { step: '0.01' }),
      txt('concepto', 'Concepto', true),
      { ...sel('estado_pago', 'Estado de pago', ['CONFIRMADO', 'PENDIENTE', 'RECHAZADO']), required: true },
    ],
  },
  {
    key: 'recordatorios_y_notas',
    label: 'Recordatorios',
    glyph: 'note',
    description: 'Notas, cápsulas de recuerdos y recordatorios de metas.',
    columns: [id('id_nota', 'ID'), num('id_evento', 'Evento'), num('id_usuario', 'Usuario', true), txt('mensaje', 'Mensaje')],
    fields: [
      num('id_evento', 'ID evento (opcional)'),
      num('id_usuario', 'ID usuario', true),
      area('mensaje', 'Mensaje', true),
      date('fecha_recordatorio', 'Fecha recordatorio'),
      bool('notificado', 'Ya notificado'),
    ],
  },
]

export const tablaPorKey = (key) => CATALOGO.find((t) => t.key === key)

export const VISTAS = [
  {
    key: 'vw_reporte_consolidado_saldos',
    label: 'Saldos consolidados',
    glyph: 'wallet',
    description: 'Saldo personal, compartido y total combinado por persona.',
    columns: [
      { key: 'nombre', label: 'Persona' },
      { key: 'saldo_personal', label: 'Personal' },
      { key: 'saldo_compartido', label: 'Compartido' },
      { key: 'total_combinado', label: 'Total' },
    ],
  },
  {
    key: 'vw_reporte_progreso_eventos',
    label: 'Progreso de eventos',
    glyph: 'chart',
    description: 'Objetivo, acumulado, faltante, porcentaje y ritmo semanal.',
    columns: [
      { key: 'titulo', label: 'Meta' },
      { key: 'fecha_evento', label: 'Fecha' },
      { key: 'es_fecha_tentativa', label: '¿Tentativa?' },
      { key: 'monto_objetivo', label: 'Objetivo' },
      { key: 'monto_acumulado', label: 'Acumulado' },
      { key: 'monto_faltante', label: 'Faltante' },
      { key: 'porcentaje_avance', label: 'Avance %' },
      { key: 'total_movimientos', label: 'Movs.' },
    ],
  },
  {
    key: 'vw_reporte_actividad_categorias',
    label: 'Actividad por categoría',
    glyph: 'chart',
    description: 'Aportado, retirado y balance neto por persona y categoría.',
    columns: [
      { key: 'usuario', label: 'Persona' },
      { key: 'categoria', label: 'Categoría' },
      { key: 'tipo_cuenta', label: 'Tipo cuenta' },
      { key: 'total_aportado', label: 'Aportado' },
      { key: 'total_retirado', label: 'Retirado' },
      { key: 'balance_neto', label: 'Balance' },
    ],
  },
]
