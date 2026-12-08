'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import type { FeaturedVehicle } from '@/lib/featured-vehicles'
import { formatCurrency, formatKilometers } from '@/lib/utils'

const MAX_UNITS = 4

/** Real featured stock on display. The visitor chooses the unit; nothing autoplays. */
export function HeroShowcase({ vehicles }: { vehicles: FeaturedVehicle[] }) {
    const units = vehicles.slice(0, MAX_UNITS)
    const [selected, setSelected] = useState(0)
    // The first photo is the LCP element, so the reveal only runs after a change.
    const [swapped, setSwapped] = useState(false)
    const unit = units[selected]

    if (!unit) return null

    const name = `${unit.brand} ${unit.model}`

    return (
        <div className="mx-auto w-full max-w-xl lg:mr-0">
            <div className="relative">
                <div aria-hidden="true" className="slant absolute -bottom-4 -top-4 -left-4 right-[30%] bg-primary-500 lg:-left-16" />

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
                        </div>

                        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t-4 border-gray-900 p-4 sm:p-5" aria-live="polite">
                            <div className="min-w-0">
                                <p className="display text-xl text-gray-900 sm:text-2xl">{name}</p>
                                <p className="mt-1 text-sm tabular-nums text-gray-600">
                                    {[unit.version, unit.year, formatKilometers(unit.km)].filter(Boolean).join(' · ')}
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <p className="display text-2xl tabular-nums text-primary-700 sm:text-3xl">{formatCurrency(unit.price)}</p>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition-transform motion-safe:group-hover:translate-x-1">
                                    <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
                                    <span className="sr-only">Ver este auto</span>
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>
            </div>

            {units.length > 1 && (
                <div className="mt-7 grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Autos destacados en exhibición">
                    {units.map((option, index) => (
                        <button
                            key={option.id}
                            type="button"
                            aria-label={`Mostrar ${option.brand} ${option.model}`}
                            aria-pressed={index === selected}
                            onClick={() => {
                                setSelected(index)
                                setSwapped(true)
                            }}
                            className={`relative aspect-[4/3] overflow-hidden rounded-md bg-studio transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${index === selected ? 'ring-2 ring-gray-900 ring-offset-2' : 'opacity-60 hover:opacity-100'}`}
                        >
                            {option.image && <Image src={option.image} alt="" fill className="object-cover" sizes="160px" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
