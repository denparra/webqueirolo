import type { Vehicle } from './types'
import { portableTextToPlainText } from './richText'

const header = 'id,title,description,price,availability,link,image_link,marca,modelo,versión,año,kilometraje,transmisión,combustible,categoría,color,equipamiento'
const clean = (value?: string) => value && value !== 'N/A' ? value.trim() : ''
const escape = (value: string) => {
  const safe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function vehiclesToCatalogCsv(vehicles: Vehicle[], siteUrl: string): string {
  const rows = vehicles.flatMap((v) => {
    const brand = clean(v.brand)
    const model = clean(v.model)
    const title = [brand, model, clean(v.version), v.year ? String(v.year) : ''].filter(Boolean).join(' ')
    if (!v.id?.trim() || !v.slug?.trim() || !title) return []
    const fields = [
      v.id, title, portableTextToPlainText(v.description).slice(0, 2000),
      v.price ? `${v.price} CLP` : '', 'in_stock',
      `${siteUrl.replace(/\/+$/, '')}/vehiculos/${encodeURIComponent(v.slug)}`,
      v.image?.startsWith('https://') ? v.image : '', brand, model, v.version || '',
      v.year ? String(v.year) : '', v.km ? String(v.km) : '', v.transmission || '',
      v.fuelType || '', v.category || '', v.specs?.color || '', (v.features || []).join('; '),
    ]
    return [fields.map(escape).join(',')]
  })
  return [header, ...rows].join('\r\n')
}
