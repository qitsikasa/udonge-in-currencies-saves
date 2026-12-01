import { supabase } from './supabase'

// Traduce los errores PostgreSQL a lenguaje humano (Regla de los 5 segundos).
export function humanizarError(error) {
  const texto = String(error?.message || error || '')
  if (/Saldo insuficiente/i.test(texto)) return 'Saldo insuficiente en este cofre. No se descontó nada.'
  if (/supera el monto acumulado/i.test(texto)) return 'El retiro supera lo ahorrado en esa meta. No se cambió nada.'
  if (/monto debe ser mayor/i.test(texto)) return 'El monto debe ser mayor a 0.'
  if (/Cuenta no encontrada|inactiva/i.test(texto)) return 'La cuenta no existe o está inactiva.'
  if (/meta no pertenece/i.test(texto)) return 'Esa meta no pertenece al cofre elegido.'
  if (/concepto es obligatorio/i.test(texto)) return 'Escribe un concepto para el movimiento.'
  return texto || 'No se pudo registrar el movimiento.'
}

/**
 * Llama a la RPC atómica. `eventoId` se envía como null cuando no hay meta,
 * coincidiendo con el tipo INT nullable de PostgreSQL.
 */
export async function registrarMovimiento({ cuentaId, usuarioId, eventoId, tipo, monto, concepto }) {
  const { data, error } = await supabase.rpc('registrar_movimiento_ahorro', {
    p_id_cuenta: Number(cuentaId),
    p_id_usuario: Number(usuarioId),
    p_id_evento: eventoId === '' || eventoId == null ? null : Number(eventoId),
    p_tipo: tipo,
    p_monto: Number(monto),
    p_concepto: concepto,
  })

  if (error) return { ok: false, message: humanizarError(error) }
  return { ok: true, data, message: data?.mensaje || 'Movimiento registrado.' }
}

export const money = (valor) =>
  new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' }).format(Number(valor || 0))
