/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import siteConfig from '@/config'
import { VehicleCard } from '@/components/vehicles/VehicleCard'
import type { Vehicle } from '@/lib/types'

const vehicle: Vehicle = {
    id: '1',
    slug: 'demo',
    brand: 'Marca',
    model: 'Modelo',
    year: 2020,
    price: 10_000_000,
    monthlyPayment: 260_815,
    km: 50_000,
    transmission: 'Manual',
    fuelType: 'Gasolina',
    image: '/images/demo.jpg',
    images: ['/images/demo.jpg'],
    isNew: false,
    specs: { drivetrain: '4x2', seating: 5, doors: 5 },
    features: [],
}

describe('VehicleCard', () => {
    const html = renderToStaticMarkup(<VehicleCard vehicle={vehicle} />)

    it('shows save and compare without hover, with their state', () => {
        expect(html).toContain('aria-label="Agregar a favoritos"')
        expect(html).toContain('aria-label="Agregar al comparador"')
        expect(html.match(/aria-pressed="false"/g)).toHaveLength(2)
        expect(html).not.toContain('opacity-0')
    })

    it('keeps open, WhatsApp and the loan disclaimer', () => {
        expect(html).toContain('href="/vehiculos/demo"')
        expect(html).toContain('Ver Vehículo')
        expect(html).toContain('wa.me')
        expect(html).toContain(siteConfig.loanSimulation.disclaimerShort)
    })
})
