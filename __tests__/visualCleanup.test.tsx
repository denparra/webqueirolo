/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { PageHeader } from '@/components/shared/PageHeader'
import { Slider } from '@/components/ui/slider'
import { HomeClosingSection } from '@/components/home/HomeClosingSection'
import { VehicleFilters } from '@/components/vehicles/VehicleFilters'
import { DEFAULT_VEHICLE_FILTERS } from '@/lib/constants/vehicleFilters'
import AboutPage from '@/app/nosotros/page'
import type { Vehicle } from '@/lib/types'

describe('PageHeader', () => {
    const html = renderToStaticMarkup(<PageHeader title="Servicios" description="Texto" />)

    it('drops the decorative slanted bars', () => {
        expect(html).not.toContain('slant absolute')
        expect(html).toContain('Servicios')
    })
})

describe('Slider', () => {
    it('renders one thumb per value', () => {
        const html = renderToStaticMarkup(<Slider value={[10, 40]} min={0} max={50} />)
        expect(html.match(/role="slider"/g)).toHaveLength(2)
    })

    it('keeps a single thumb for a single value', () => {
        const html = renderToStaticMarkup(<Slider value={[10]} min={0} max={50} />)
        expect(html.match(/role="slider"/g)).toHaveLength(1)
    })
})

describe('HomeClosingSection', () => {
    const html = renderToStaticMarkup(<HomeClosingSection />)

    it('closes the home page with contact details instead of a red band', () => {
        expect(html).toContain('¿Listo para tu próximo auto?')
        expect(html).toContain('Lo Barnechea, Santiago')
        expect(html).toContain('Lunes a Viernes: 09:30 - 18:00')
        expect(html).toContain('href="tel:+56972149979"')
        expect(html).toContain('https://wa.me/')
        expect(html).not.toContain('bg-primary-action')
    })
})

describe('VehicleFilters brand list', () => {
    const vehicles = Array.from({ length: 8 }, (_, i) => ({
        id: String(i),
        brand: `BRAND${String.fromCharCode(65 + i)}`,
        transmission: 'Automático',
        fuelType: 'Gasolina',
        category: 'SUV',
    })) as unknown as Vehicle[]

    it('shows five brands and a control to see the rest', () => {
        const html = renderToStaticMarkup(
            <VehicleFilters
                filters={DEFAULT_VEHICLE_FILTERS}
                onFiltersChange={() => {}}
                resultCount={8}
                allVehicles={vehicles}
            />
        )
        expect(html).toContain('BRANDE')
        expect(html).not.toContain('BRANDF')
        expect(html).toContain('Ver todas las marcas (8)')
    })

    it('keeps a selected brand visible even when it is not among the first five', () => {
        const html = renderToStaticMarkup(
            <VehicleFilters
                filters={{ ...DEFAULT_VEHICLE_FILTERS, brands: ['brandh'] }}
                onFiltersChange={() => {}}
                resultCount={1}
                allVehicles={vehicles}
            />
        )
        expect(html).toContain('BRANDH')
    })
})

describe('Nosotros page', () => {
    const html = renderToStaticMarkup(<AboutPage />)

    it('removes the unverified stock figure and placeholder testimonials', () => {
        expect(html).not.toContain('~50')
        expect(html).not.toContain('Cliente Satisfecho')
        expect(html).not.toContain('bg-primary-900')
    })

    it('keeps the history and the remaining figures', () => {
        expect(html).toContain('Nuestra Historia')
        expect(html).toContain('Años de Experiencia')
        expect(html).toContain('Vehículos Vendidos')
    })
})
