'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, PauseIcon, PlayIcon } from '@heroicons/react/24/solid'
import type { FeaturedVehicle } from '@/lib/featured-vehicles'
import { formatCurrency, formatKilometers } from '@/lib/utils'

const MAX_UNITS = 4
export const HERO_ROTATION_MS = 6000

/**
 * Real featured stock on display. Units rotate on their own until the visitor picks one;
 * rotation pauses on hover, focus, a hidden tab or the pause control, and never runs
 * when the visitor prefers reduced motion.
 */
export function HeroShowcase({ vehicles }: { vehicles: FeaturedVehicle[] }) {
    const units = vehicles.slice(0, MAX_UNITS)
    const [selected, setSelected] = useState(0)
    // The first photo is the LCP element, so the reveal only runs after a change.
    const [swapped, setSwapped] = useState(false)
    // Off until mounted: the server render never rotates and reduced motion keeps it off.
    const [rotating, setRotating] = useState(false)
    const [chosen, setChosen] = useState(false)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
    const [hidden, setHidden] = useState(false)
    const [motionAllowed, setMotionAllowed] = useState(false)
    const canRotate = units.length > 1 && !chosen

    useEffect(() => {
        const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (!reduce) {
            setMotionAllowed(true)
            setRotating(true)
        }
        const onVisibility = () => setHidden(document.hidden)
        document.addEventListener('visibilitychange', onVisibility)
        return () => document.removeEventListener('visibilitychange', onVisibility)
    }, [])

    const active = canRotate && rotating && !hovered && !focused && !hidden
    const showProgress = units.length > 1 && motionAllowed

    useEffect(() => {
        if (!active) return
        const timer = setTimeout(() => {
            setSelected((current) => (current + 1) % units.length)
            setSwapped(true)
        }, HERO_ROTATION_MS)
        return () => clearTimeout(timer)
    }, [active, selected, units.length])

    const unit = units[selected]

    if (!unit) return null

    const next = units[(selected + 1) % units.length]

    const name = `${unit.brand} ${unit.model}`

    return (
        <div
            className="hero-showcase mx-auto w-full max-w-xl"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
            }}
        >
            <div className="relative">
                {/* Ambient glow taken from the car on display, so the stage changes colour with each unit. */}
                <div key={unit.id} data-hero-glow aria-hidden="true" className="hero-glow pointer-events-none absolute -inset-6 overflow-hidden rounded-[2rem] lg:-inset-10">
                    {unit.lqip ? (
                        <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${unit.lqip})` }} />
                    ) : (
                        unit.image && <Image src={unit.image} alt="" fill sizes="96px" className="object-cover" />
                    )}
                </div>

                <div className="relative overflow-hidden rounded-xl bg-white shadow-2xl">
                    <Link href={`/vehiculos/${unit.slug}`} className="group block focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary-600">
                        <div className="relative aspect-[4/3] bg-studio">
                            <div key={unit.id} className={`absolute inset-0 ${swapped ? 'stage-reveal' : ''}`}>
                                {unit.image && (
                                    <Image
                                        src={unit.image}
                                        alt={`${name} ${unit.year}`}
                                        fill
                                        priority={selected === 0}
                                        className="object-contain"
                                        sizes="(max-width: 1024px) 100vw, 55vw"
                                        placeholder={unit.lqip ? 'blur' : undefined}
                                        blurDataURL={unit.lqip}
                                    />
                                )}
                            </div>
                            {/* Warm the next photo so an automatic change never shows an empty stage. */}
                            {active && next.image && next.id !== unit.id && (
                                <Image src={next.image} alt="" fill aria-hidden="true" className="invisible object-contain" sizes="(max-width: 1024px) 100vw, 55vw" />
                            )}
                        </div>

                        <div className="grid" data-hero-info-reserve aria-live={chosen ? 'polite' : 'off'}>
                        {units.map((item, index) => (
                        <div key={item.id} aria-hidden={index !== selected ? true : undefined} className={`col-start-1 row-start-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t-4 border-gray-900 p-4 sm:p-5 lg:flex-nowrap lg:items-center lg:gap-x-4 lg:border-t-[3px] lg:px-4 lg:py-2.5 ${index !== selected ? 'invisible' : ''}`}>
                            <div className="min-w-0">
                                <p className="display text-xl text-gray-900 sm:text-2xl lg:text-lg lg:leading-tight">{item.brand} {item.model}</p>
                                <p className="mt-1 text-sm tabular-nums text-gray-600 lg:mt-0.5 lg:text-xs">
                                    {[item.version, item.year, formatKilometers(item.km)].filter(Boolean).join(' · ')}
                                </p>
                            </div>
                            <div className="flex items-center gap-4 lg:shrink-0">
                                <p className="display text-2xl tabular-nums text-primary-700 sm:text-3xl lg:whitespace-nowrap lg:text-[22px]">{formatCurrency(item.price)}</p>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition-transform motion-safe:group-hover:translate-x-1">
                                    <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
                                    <span className="sr-only">Ver este auto</span>
                                </span>
                            </div>
                        </div>
                        ))}
                        </div>
                    </Link>
                </div>
            </div>

            {showProgress && (
                <div data-hero-progress={chosen ? undefined : true} aria-hidden="true" className={`mt-6 h-[3px] overflow-hidden rounded-full bg-gray-300 lg:mt-3 ${chosen ? 'invisible' : ''}`}>
                    <span
                        key={`${selected}-${active}`}
                        className={`block h-full origin-left bg-primary-500 ${active ? 'hero-progress' : 'scale-x-0'}`}
                        style={{ animationDuration: `${HERO_ROTATION_MS}ms` }}
                    />
                </div>
            )}

            {units.length > 1 && (
                <div className={`${showProgress ? 'mt-4' : 'mt-7'} flex items-center gap-2 sm:gap-3 lg:mt-3`}>
                {showProgress && (
                    <div className={chosen ? 'invisible' : ''} aria-hidden={chosen ? true : undefined}>
                        <RotationToggle rotating={rotating} onToggle={() => setRotating((value) => !value)} />
                    </div>
                )}
                <div className="grid flex-1 grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Autos destacados en exhibición">
                    {units.map((option, index) => (
                        <button
                            key={option.id}
                            type="button"
                            aria-label={`Mostrar ${option.brand} ${option.model}`}
                            aria-pressed={index === selected}
                            onClick={() => {
                                setSelected(index)
                                setSwapped(true)
                                setChosen(true)
                            }}
                            className={`relative aspect-[4/3] overflow-hidden rounded-md bg-studio transition-opacity lg:aspect-auto lg:h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${index === selected ? 'ring-2 ring-gray-900 ring-offset-2' : 'opacity-60 hover:opacity-100'}`}
                        >
                            {option.image && <Image src={option.image} alt="" fill className="object-cover" sizes="160px" />}
                        </button>
                    ))}
                </div>
                </div>
            )}
        </div>
    )
}

function RotationToggle({ rotating, onToggle }: { rotating: boolean; onToggle: () => void }) {
    const Icon = rotating ? PauseIcon : PlayIcon
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={rotating ? 'Pausar rotación de autos' : 'Reanudar rotación de autos'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
        >
            <Icon className="h-4 w-4" aria-hidden="true" />
        </button>
    )
}
