/**
 * @jest-environment node
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { WhatsAppIcon } from '@/components/shared/WhatsAppIcon'
import WhatsAppButton from '@/components/shared/WhatsAppButton'

describe('WhatsAppIcon', () => {
    it('is a decorative inline SVG that inherits the text color', () => {
        const html = renderToStaticMarkup(<WhatsAppIcon className="h-5 w-5" />)
        expect(html).toContain('<svg')
        expect(html).toContain('aria-hidden="true"')
        expect(html).toContain('fill="currentColor"')
        expect(html).toContain('class="h-5 w-5"')
    })

    it('replaces the generic chat bubble on the floating button', () => {
        const html = renderToStaticMarkup(<WhatsAppButton />)
        expect(html).toContain('data-icon="whatsapp"')
        expect(html).toContain('aria-label="Consultar por WhatsApp"')
    })
})
