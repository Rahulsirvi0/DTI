export const CATEGORY_OPTIONS = ['Breakfast', 'Lunch', 'Snacks', 'Drink']

export const normalizeCategory = (value) => {
  const raw = String(value || '').trim().toLowerCase()

  if (raw.includes('breakfast')) return 'Breakfast'
  if (raw.includes('lunch') || raw.includes('main')) return 'Lunch'
  if (raw.includes('snack')) return 'Snacks'
  if (raw.includes('drink') || raw.includes('beverage')) return 'Drink'

  return 'Snacks'
}