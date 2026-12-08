/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { CategoryLinks } from '@/components/home/CategoryLinks'

describe('CategoryLinks', () => {
    const html = renderToStaticMarkup(
        <CategoryLinks
            options={[
                { slug: 'suv', label: 'SUV', count: 7, image: 'https://cdn.sanity.io/a.jpg' },
                { slug: 'sedan', label: 'Sedán', count: 2 },
            ]}
        />
    )

    it('links each category to the filtered catalog with its count', () => {
        expect(html).toContain('href="/vehiculos?category=suv"')
        expect(html).toContain('href="/vehiculos?category=sedan"')
        expect(html).toContain('7 disponibles')
        expect(html).toContain('2 disponibles')
    })

    it('only renders the options it receives', () => {
        expect(html).not.toContain('coupe')
    })

    it('uses the singular for one unit', () => {
        const one = renderToStaticMarkup(<CategoryLinks options={[{ slug: 'comercial', label: 'Comercial', count: 1 }]} />)
        expect(one).toContain('1 disponible<')
    })
})
