/** @jest-environment node */
import { vehiclesToCatalogCsv } from '@/lib/catalogCsv'
import type { Vehicle } from '@/lib/types'

const vehicle = {
  id: 'id1', slug: 'auto uno', brand: 'Toyota', model: 'RAV4', version: 'XL', year: 2020,
  price: 123, km: 50, transmission: 'Manual', fuelType: 'Gasolina', category: 'SUV',
  image: 'https://example.com/car.jpg', features: ['A', 'B'], specs: { color: 'Rojo' },
  description: 'uno, "dos"\ntres',
} as Vehicle

test('exports the declared fields using CSV escaping and CRLF', () => {
  const csv = vehiclesToCatalogCsv([vehicle], 'https://example.com/')
  expect(csv).toContain('id,title,description,price,availability,link,image_link,marca,modelo,versión,año,kilometraje,transmisión,combustible,categoría,color,equipamiento\r\n')
  expect(csv).toContain('id1,Toyota RAV4 XL 2020,"uno, ""dos""\ntres",123 CLP,in_stock,https://example.com/vehiculos/auto%20uno,https://example.com/car.jpg,Toyota,RAV4,XL,2020,50,Manual,Gasolina,SUV,Rojo,A; B')
})

test('omits invalid records and excludes defaults and data images', () => {
  const csv = vehiclesToCatalogCsv([{ ...vehicle, brand: 'N/A', model: 'N/A', version: '', year: 0 }, { ...vehicle, slug: '' }, { ...vehicle, id: '' }, { ...vehicle, price: 0, year: 0, km: 0, image: 'data:image/svg+xml,x', description: [{ _type: 'block', children: [{ _type: 'span', text: 'Texto' }] }] }], 'https://example.com')
  expect(csv.split('\r\n')).toHaveLength(2)
  expect(csv).toContain('Texto,,in_stock')
  expect(csv).not.toContain('data:image')
})

test('truncates descriptions and excludes unrelated vehicle fields', () => {
  const csv = vehiclesToCatalogCsv([{ ...vehicle, description: 'x'.repeat(2001), monthlyPayment: 987654, specs: { ...vehicle.specs, drivetrain: 'secret-drive', seating: 7, doors: 4 } }], 'https://example.com')
  expect(csv).toContain('x'.repeat(2000))
  expect(csv).not.toContain('x'.repeat(2001))
  expect(csv).not.toContain('987654')
  expect(csv).not.toContain('secret-drive')
})

test.each(['=1+1', '+SUM(1)', '-1+2', '@cmd', '  =1+1', '\t=1+1'])('neutralizes spreadsheet formula text %s', (value) => {
  const csv = vehiclesToCatalogCsv([{ ...vehicle, description: value }], 'https://example.com')
  expect(csv).toContain(`'${value}`)
})
