/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { HeroSection } from '@/components/home/HeroSection'

jest.mock('@/lib/featured-vehicles', () => ({ getFeaturedVehicles: jest.fn().mockResolvedValue([]) }))

describe('HeroSection credential line', () => {
    it('shows a static years credential with a standalone red plus and local copy', async () => {
        const html = renderToStaticMarkup(await HeroSection())
        expect(html).toContain('data-hero-credential')
        const plusClasses = html.match(/<span class="([^"]*)">\+<\/span>/)?.[1] ?? ''
        expect(plusClasses).toContain('text-primary-700')
        expect(plusClasses).not.toMatch(/\bbg-/)
        expect(html).toContain('Más de 60 años')
        expect(html).toContain('Compra o consigna tu auto en Lo Barnechea.')
        expect(html).not.toContain('text-primary-700">Queirolo Autos')
    })

    it('keeps the brand in the headline for search engines and screen readers', async () => {
        const html = renderToStaticMarkup(await HeroSection())
        const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
        expect(h1).toContain('<span class="sr-only">Queirolo Autos: </span>')
        expect(h1).toContain('Tu próximo auto, con la confianza de siempre')
    })
})
