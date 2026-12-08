import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { HeroShowcase, HERO_ROTATION_MS } from '@/components/home/HeroShowcase'
import type { FeaturedVehicle } from '@/lib/featured-vehicles'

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

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function render(ui: React.ReactElement) {
    act(() => { root.render(ui) })
    return { container }
}

const button = (label: string) => container.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement | null
const click = (label: string) => act(() => { button(label)!.click() })
const hover = (type: 'mouseover' | 'mouseout') =>
    act(() => { container.firstElementChild!.dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: document.body })) })
const pressed = () => container.querySelector('button[aria-pressed="true"]')?.getAttribute('aria-label')

function mockReducedMotion(reduce: boolean) {
    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
        matches: reduce && query.includes('reduce'),
        media: query,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
    }))
}

describe('HeroShowcase autoplay', () => {
    beforeEach(() => {
        jest.useFakeTimers()
        mockReducedMotion(false)
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })
    afterEach(() => {
        act(() => root.unmount())
        container.remove()
        jest.useRealTimers()
    })

    it('advances to the next unit on its own and wraps around', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        expect(pressed()).toBe('Mostrar Brand1 Model1')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(pressed()).toBe('Mostrar Brand2 Model2')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(pressed()).toBe('Mostrar Brand1 Model1')
    })

    it('stops rotating once the visitor picks a unit', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2), unit(3)]} />)
        click('Mostrar Brand3 Model3')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS * 3) })
        expect(pressed()).toBe('Mostrar Brand3 Model3')
    })

    it('can be paused and resumed with a visible control', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        click('Pausar rotación de autos')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS * 2) })
        expect(pressed()).toBe('Mostrar Brand1 Model1')
        click('Reanudar rotación de autos')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(pressed()).toBe('Mostrar Brand2 Model2')
    })

    it('pauses while the pointer is over the showcase', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        hover('mouseover')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS * 2) })
        expect(pressed()).toBe('Mostrar Brand1 Model1')
        hover('mouseout')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(pressed()).toBe('Mostrar Brand2 Model2')
    })

    it('does not rotate when the visitor prefers reduced motion', () => {
        mockReducedMotion(true)
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS * 2) })
        expect(pressed()).toBe('Mostrar Brand1 Model1')
        expect(container.innerHTML).not.toContain('rotación de autos')
    })

    it('announces the caption only after a manual choice', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        expect(container.querySelector('[aria-live]')?.getAttribute('aria-live')).toBe('off')
        click('Mostrar Brand2 Model2')
        expect(container.querySelector('[aria-live]')?.getAttribute('aria-live')).toBe('polite')
    })
})

describe('HeroShowcase backdrop and progress', () => {
    beforeEach(() => {
        jest.useFakeTimers()
        mockReducedMotion(false)
        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })
    afterEach(() => {
        act(() => root.unmount())
        container.remove()
        jest.useRealTimers()
    })

    const glow = () => container.querySelector('[data-hero-glow]')
    const progress = () => container.querySelector('[data-hero-progress]')

    it('replaces the red slant with a blurred glow of the unit on display', () => {
        render(<HeroShowcase vehicles={[{ ...unit(1), lqip: 'data:image/jpeg;base64,AAA' }, unit(2)]} />)
        expect(container.innerHTML).not.toContain('slant')
        expect(glow()?.getAttribute('aria-hidden')).toBe('true')
        expect(glow()?.innerHTML).toContain('data:image/jpeg;base64,AAA')
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(glow()?.innerHTML).toContain('2.jpg')
    })

    it('shows a progress bar that restarts with each unit while rotating', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        const first = progress()?.firstElementChild
        expect(first?.getAttribute('style')).toContain(`${HERO_ROTATION_MS}ms`)
        act(() => { jest.advanceTimersByTime(HERO_ROTATION_MS) })
        expect(progress()?.firstElementChild).not.toBe(first)
    })

    it('drops the progress bar after a manual choice or with reduced motion', () => {
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        click('Mostrar Brand2 Model2')
        expect(progress()).toBeNull()
        act(() => root.unmount())
        root = createRoot(container)
        mockReducedMotion(true)
        render(<HeroShowcase vehicles={[unit(1), unit(2)]} />)
        expect(progress()).toBeNull()
    })
})
