import { supabase } from "../lib/supabaseClient"
import { normalizeCategory } from "../utils/categoryUtils"

const primaryMenuTable = import.meta.env.VITE_SUPABASE_MENU_TABLE || 'menu_items'
const fallbackMenuTable = primaryMenuTable === 'menu_items' ? 'menu' : 'menu_items'
const menuTables = [primaryMenuTable, fallbackMenuTable]

const isMissingTableError = (error) => error?.code === 'PGRST205'

const normalizeMenuItem = (item) => {
  const stockValue = item.stock ?? item.quantity ?? item.available_count
  const normalizedStock = Number.isFinite(Number(stockValue)) ? Number(stockValue) : undefined
  const isAvailable = item.isAvailable ?? item.is_available ?? (normalizedStock !== undefined ? normalizedStock > 0 : true)

  return {
    ...item,
    name: item.name || item.title || 'Item',
    description: item.description || '',
    price: Number(item.price ?? 0),
    category: normalizeCategory(item.category),
    image: item.image || item.image_url || '',
    isAvailable: Boolean(isAvailable),
    stock: normalizedStock,
    popular: Boolean(item.popular ?? item.is_popular ?? false),
  }
}

const buildMenuPayload = (itemData) => {
  const stock = Number(itemData.stock)
  const hasStock = Number.isFinite(stock)
  const isAvailable = Object.prototype.hasOwnProperty.call(itemData, 'isAvailable')
    ? Boolean(itemData.isAvailable)
    : hasStock
      ? stock > 0
      : true

  const payload = {
    name: itemData.name,
    description: itemData.description,
    price: Number(itemData.price),
    category: normalizeCategory(itemData.category),
    image_url: itemData.image,
    is_available: isAvailable,
  }

  if (Object.prototype.hasOwnProperty.call(itemData, 'is_veg')) {
    payload.is_veg = Boolean(itemData.is_veg)
  }

  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined && value !== null)
  )
}

const runWithMenuTableFallback = async (runner) => {
  let lastError = null

  for (const tableName of menuTables) {
    const result = await runner(tableName)

    if (!result.error) {
      return result
    }

    if (!isMissingTableError(result.error)) {
      return result
    }

    lastError = result.error
  }

  return { data: null, error: lastError }
}

// GET ALL MENU ITEMS
export const getMenuItems = async () => {
  const { data, error } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).select("*").order("id", { ascending: true })
  )

  if (error) {
    console.error("Error fetching menu:", error)
    return []
  }

  return (Array.isArray(data) ? data : []).map(normalizeMenuItem)
}

export const addMenuItem = async (itemData) => {
  const payload = buildMenuPayload(itemData)

  const { data, error } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).insert([payload]).select()
  )

  if (error) {
    throw error
  }

  return (Array.isArray(data) ? data : []).map(normalizeMenuItem)
}

export const updateMenuItem = async (itemId, itemData) => {
  const payload = buildMenuPayload(itemData)

  const { data, error } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).update(payload).eq('id', itemId).select()
  )

  if (error) {
    throw error
  }

  return (Array.isArray(data) ? data : []).map(normalizeMenuItem)
}

export const deleteMenuItem = async (itemId) => {
  const { error } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).delete().eq('id', itemId)
  )

  if (error) {
    throw error
  }
}


// INITIALIZE MENU (used when menu is empty)
export const initializeMenu = async (menuItems) => {
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    return []
  }

  const payload = menuItems.map(buildMenuPayload)

  const { data, error } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).insert(payload)
  )

  if (error) {
    console.error('Menu initialization failed:', error)
    return null
  }

  return (Array.isArray(data) ? data : []).map(normalizeMenuItem)
}


// REDUCE STOCK AFTER ORDER
export const reduceStock = async (itemId, quantity) => {
  const normalizedQuantity = Number(quantity)

  if (!Number.isFinite(normalizedQuantity) || normalizedQuantity <= 0) return

  const { data: rows, error: fetchError } = await runWithMenuTableFallback((tableName) =>
    supabase.from(tableName).select('*').eq('id', itemId).limit(1)
  )

  if (fetchError) {
    console.error("Stock fetch failed:", fetchError)
    return
  }

  const item = Array.isArray(rows) ? rows[0] : null

  if (!item || typeof item.stock !== 'number') {
    return
  }

  const newStock = Math.max(0, item.stock - normalizedQuantity)

  const { error } = await runWithMenuTableFallback((tableName) =>
    supabase
      .from(tableName)
      .update({ stock: newStock, is_available: newStock > 0 })
      .eq('id', itemId)
  )

  if (error) {
    console.error("Stock/availability update failed:", error)
  }
}


// REALTIME MENU UPDATE SUBSCRIPTION
export const subscribeToMenuChanges = (callback) => {
  const channel = supabase
    .channel('menu-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: primaryMenuTable },
      payload => {
        callback(payload)
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}