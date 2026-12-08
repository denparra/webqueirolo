/**
 * @jest-environment node
 */
import { readFileSync } from 'fs'
import { join } from 'path'
import { renderToStaticMarkup } from 'react-dom/server'
import { FadeIn } from '@/components/animations/FadeIn'
import { SlideUp } from '@/components/animations/SlideUp'

const source = (file: string) => readFileSync(join(process.cwd(), file), 'utf8')

describe('scroll reveal fallbacks', () => {
    it.each([
        ['FadeIn', FadeIn],
        ['SlideUp', SlideUp],
    ])('%s marks its content so CSS can force it visible', (_name, Reveal) => {
        const html = renderToStaticMarkup(<Reveal>Contenido</Reveal>)
        expect(html).toContain('data-motion-reveal=""')
        expect(html).toContain('Contenido')
    })

    it('forces visibility when reduced motion is requested', () => {
        expect(source('app/globals.css')).toMatch(
            /prefers-reduced-motion: reduce\)\s*\{\s*\[data-motion-reveal\]\s*\{\s*opacity: 1 !important;\s*transform: none !important;/
        )
    })

    it('forces visibility without JavaScript', () => {
        expect(source('app/layout.tsx')).toMatch(/<noscript>[\s\S]*\[data-motion-reveal\][\s\S]*<\/noscript>/)
    })
})
