/** @jest-environment node */
import { GET } from '@/app/catalogo.csv/route'
import { getVehicles } from '@/lib/vehicles'
jest.mock('@/lib/vehicles', () => ({ getVehicles: jest.fn() }))
const getMock = getVehicles as jest.Mock
const request = (query = '') => new Request('https://example.com/catalogo.csv' + query) as any

afterEach(() => { delete process.env.CATALOG_FEED_KEY; jest.resetAllMocks() })
test('configuration, authentication, fetch failure and empty success are safe', async () => {
  let response = await GET(request())
  expect(response.status).toBe(503)
  expect(response.headers.get('cache-control')).toBe('private, no-store')
  expect(response.headers.get('x-robots-tag')).toBe('noindex')
  expect(await response.text()).toBe('Catalog feed is not configured')
  process.env.CATALOG_FEED_KEY = 'test-key'
  response = await GET(request('?clave=wrong'))
  expect(response.status).toBe(401)
  expect(await response.text()).toBe('Unauthorized')
  expect(getMock).not.toHaveBeenCalled()
  expect(response.headers.get('cache-control')).toBe('private, no-store')
  expect(response.headers.get('x-robots-tag')).toBe('noindex')
  expect((await GET(request())).status).toBe(401)
  expect(getMock).not.toHaveBeenCalled()
  getMock.mockRejectedValueOnce(new Error('secret'))
  response = await GET(request('?clave=test-key'))
  expect(response.status).toBe(503)
  expect(response.headers.get('cache-control')).toBe('private, no-store')
  expect(response.headers.get('x-robots-tag')).toBe('noindex')
  expect(await response.text()).toBe('Catalog temporarily unavailable')
  getMock.mockResolvedValueOnce([])
  response = await GET(request('?clave=test-key'))
  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe('text/csv; charset=utf-8')
  expect(response.headers.get('cache-control')).toBe('private, no-store')
  expect(response.headers.get('x-robots-tag')).toBe('noindex')
  expect(await response.text()).toBe('id,title,description,price,availability,link,image_link,marca,modelo,versión,año,kilometraje,transmisión,combustible,categoría,color,equipamiento')
})
