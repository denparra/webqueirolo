import { createHash, timingSafeEqual } from 'node:crypto'
import siteConfig from '@/config'
import { vehiclesToCatalogCsv } from '@/lib/catalogCsv'
import { getVehicles } from '@/lib/vehicles'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }
const digest = (value: string) => createHash('sha256').update(value).digest()

export async function GET(request: Request): Promise<Response> {
  const key = process.env.CATALOG_FEED_KEY
  if (!key) return new Response('Catalog feed is not configured', { status: 503, headers })
  const supplied = new URL(request.url).searchParams.get('clave') || ''
  if (!timingSafeEqual(digest(key), digest(supplied))) {
    return new Response('Unauthorized', { status: 401, headers })
  }
  try {
    const csv = vehiclesToCatalogCsv(await getVehicles(), siteConfig.url)
    return new Response(csv, { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8' } })
  } catch {
    return new Response('Catalog temporarily unavailable', { status: 503, headers })
  }
}
