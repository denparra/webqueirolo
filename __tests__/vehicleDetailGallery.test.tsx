/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { VehicleDetailGallery } from '@/components/vehicles/VehicleDetailGallery'
import type { Vehicle } from '@/lib/types'

const vehicle = (count: number, isNew = false): Vehicle => ({
    id: '1',
    slug: 'demo',
    brand: 'Marca',
    model: 'Modelo',
    year: 2020,
    price: 10_000_000,
    monthlyPayment: 1,
    km: 1,
    transmission: 'Manual',
    fuelType: 'Gasolina',
    image: '/images/1.jpg',
    images: Array.from({ length: count }, (_, i) => `/images/${i + 1}.jpg`),
    isNew,
    specs: { drivetrain: '4x2', seating: 5, doors: 5 },
    features: [],
})

describe('VehicleDetailGallery', () => {
    it('offers one thumbnail button per photo plus a separate zoom action', () => {
        const html = renderToStaticMarkup(<VehicleDetailGallery vehicle={vehicle(7)} />)
        expect(html.match(/aria-label="Ver foto \d+"/g)).toHaveLength(7)
        expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
        expect(html).toContain('aria-label="Ampliar foto 1 de 7"')
        expect(html).toContain('1 / 7')
        expect(html).not.toContain('más</span>')
    })

    it('hides thumbnails and counter for a single photo', () => {
        const html = renderToStaticMarkup(<VehicleDetailGallery vehicle={vehicle(1)} />)
        expect(html).not.toContain('Ver foto')
        expect(html).not.toContain('1 / 1')
        expect(html).toContain('aria-label="Ampliar foto 1 de 1"')
    })

    it('keeps the new-arrival badge', () => {
        const html = renderToStaticMarkup(<VehicleDetailGallery vehicle={vehicle(2, true)} />)
        expect(html).toContain('RECIÉN LLEGADO')
    })
})
