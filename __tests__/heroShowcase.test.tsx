/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { HeroShowcase } from '@/components/home/HeroShowcase'
import type { FeaturedVehicle } from '@/lib/featured-vehicles'
import { formatCurrency } from '@/lib/utils'

const unit = (n: number): FeaturedVehicle => ({
    id: String(n),
    slug: `unit-${n}`,
    brand: `Brand${n}`,
    model: `Model${n}`,
    year: 2020,
    price: n * 1_000_000,
    monthlyPayment: 100_000,
    km: 40_000,
    transmission: 'Automático',
    image: `https://cdn.sanity.io/${n}.jpg`,
    isNew: false,
})

describe('HeroShowcase', () => {
    it('presents the first unit with its price and link', () => {
        const html = renderToStaticMarkup(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        expect(html).toContain('href="/vehiculos/unit-1"')
        expect(html).toContain(formatCurrency(1_000_000))
        expect(html).not.toContain('href="/vehiculos/unit-2"')
    })

    it('offers one selector per unit, at most four, with the first pressed', () => {
        const html = renderToStaticMarkup(<HeroShowcase vehicles={[1, 2, 3, 4, 5].map(unit)} />)
        expect(html.match(/aria-label="Mostrar /g)).toHaveLength(4)
        expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
        expect(html).not.toContain('Mostrar Brand5')
    })

    it('hides the selector for a single unit and renders nothing without stock', () => {
        expect(renderToStaticMarkup(<HeroShowcase vehicles={[unit(1)]} />)).not.toContain('aria-pressed')
        expect(renderToStaticMarkup(<HeroShowcase vehicles={[]} />)).toBe('')
    })

    it('reserves the information panel for all rotating units without exposing inactive content', () => {
        const html = renderToStaticMarkup(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        expect(html).toContain('data-hero-info-reserve')
        expect(html).toContain('aria-hidden="true"')
        expect(html).toContain('Brand2 Model2')
    })
})
