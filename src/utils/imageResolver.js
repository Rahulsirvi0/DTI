const FALLBACK_FOOD_IMAGE = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=600&fit=crop'

const assetModules = import.meta.glob('../assets/*', { eager: true, import: 'default' })

const assetByBaseName = Object.entries(assetModules).reduce((acc, [path, resolvedUrl]) => {
  const fileName = path.split('/').pop()?.toLowerCase()

  if (fileName) {
    acc[fileName] = resolvedUrl
  }

  return acc
}, {})

const isExternalImage = (value) => /^(https?:|data:|blob:)/i.test(value)

const normalizeAssetKey = (value) => {
  const trimmed = value.split('?')[0].split('#')[0].trim()
  const clean = trimmed.replace(/\\/g, '/').toLowerCase()

  if (!clean) return ''

  const withoutKnownPrefixes = clean
    .replace(/^\.?\/?src\/assets\//, '')
    .replace(/^\/?assets\//, '')
    .replace(/^\/?images?\//, '')
    .replace(/^\/?img\//, '')

  return withoutKnownPrefixes.split('/').pop() || ''
}

export const resolveMenuImage = (imageValue) => {
  if (typeof imageValue !== 'string' || !imageValue.trim()) {
    return FALLBACK_FOOD_IMAGE
  }

  const raw = imageValue.trim()

  if (isExternalImage(raw)) {
    return raw
  }

  const assetKey = normalizeAssetKey(raw)

  if (assetKey && assetByBaseName[assetKey]) {
    return assetByBaseName[assetKey]
  }

  return FALLBACK_FOOD_IMAGE
}

export const getFallbackFoodImage = () => FALLBACK_FOOD_IMAGE