const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const PUBLIC_BUCKET_PATH = '/storage/v1/object/public/product_images/'

const escapeSvgText = (value) => (value || '').replace(/[&<>"']/g, (char) => {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return entities[char] || char
})

const sanitizeFileName = (value) => (value || '').split('?')[0].split('#')[0]

export const normalizeProductImageUrl = (value) => {
  const raw = (value || '').trim()
  if (!raw) {
    return ''
  }

  if (/^https?:\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
    return raw
  }

  if (raw.startsWith('//')) {
    return `https:${raw}`
  }

  if (!SUPABASE_URL) {
    return raw
  }

  if (raw.startsWith(PUBLIC_BUCKET_PATH)) {
    return `${SUPABASE_URL}${raw}`
  }

  if (raw.includes('/storage/v1/object/public/product_images/')) {
    return raw.startsWith('/') ? `${SUPABASE_URL}${raw}` : `${SUPABASE_URL}/${raw}`
  }

  if (raw.startsWith('product_images/')) {
    const fileName = sanitizeFileName(raw.replace(/^product_images\//, ''))
    return `${SUPABASE_URL}${PUBLIC_BUCKET_PATH}${fileName}`
  }

  if (!raw.includes('/')) {
    return `${SUPABASE_URL}${PUBLIC_BUCKET_PATH}${sanitizeFileName(raw)}`
  }

  return raw
}

export const createProductImageFallback = (productName = 'Product') => {
  const label = escapeSvgText(productName).slice(0, 40)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dfeff6"/><stop offset="100%" stop-color="#eef6fb"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="250" r="86" fill="#c0d8e4"/><path d="M184 482h432c0-98-76-168-216-168s-216 70-216 168z" fill="#c0d8e4"/><text x="400" y="550" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#4e7080">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}