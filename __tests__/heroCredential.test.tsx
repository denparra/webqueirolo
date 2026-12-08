/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { HeroSection } from '@/components/home/HeroSection'

jest.mock('@/lib/featured-vehicles', () => ({ getFeaturedVehicles: jest.fn().mockResolvedValue([]) }))

describe('HeroSection credential line', () => {
    it('shows the years and place above the headline instead of the red brand label', async () => {
        const html = renderToStaticMarkup(await HeroSection())
        expect(html).toContain('data-hero-credential')
        expect(html).toContain('Más de 60 años · Lo Barnechea')
        expect(html).not.toContain('text-primary-700">Queirolo Autos')
    })

    it('keeps the brand in the headline for search engines and screen readers', async () => {
        const html = renderToStaticMarkup(await HeroSection())
        const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
        expect(h1).toContain('<span class="sr-only">Queirolo Autos: </span>')
        expect(h1).toContain('Tu próximo auto, con la confianza de siempre')
    })
})
