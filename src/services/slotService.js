import { supabase } from '../lib/supabaseClient'

const normalizeSlot = (slot) => {
  const capacity = Number(slot.capacity ?? slot.max_students ?? 0)
  const booked = Number(slot.booked ?? slot.booked_students ?? 0)

  return {
    ...slot,
    capacity,
    booked,
    max_students: Number(slot.max_students ?? capacity),
    booked_students: Number(slot.booked_students ?? booked)
  }
}

export const getSlots = async () => {
  const { data, error } = await supabase
    .from('slots')
    .select('*')
    .order('id', { ascending: true })

  if (error) {
    throw error
  }

  return Array.isArray(data) ? data.map(normalizeSlot) : []
}
