'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Vehicle } from '@/lib/types'
import { VehicleGalleryLightbox } from './VehicleGalleryLightbox'
import { MagnifyingGlassPlusIcon } from '@heroicons/react/24/outline'

interface VehicleDetailGalleryProps {
    vehicle: Vehicle
}

export function VehicleDetailGallery({ vehicle }: VehicleDetailGalleryProps) {
    const [lightboxOpen, setLightboxOpen] = useState(false)
    const [selected, setSelected] = useState(0)
    // La primera foto es el LCP: el fundido solo corre después de un cambio.
    const [swapped, setSwapped] = useState(false)
    const mainButtonRef = useRef<HTMLButtonElement>(null)
    const stripRef = useRef<HTMLDivElement>(null)

    const total = vehicle.images.length
    const name = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`

    const select = (index: number) => {
        setSelected(index)
        setSwapped(true)
    }

    // Mantiene visible la miniatura activa sin mover la página.
    useEffect(() => {
        const strip = stripRef.current
        const thumb = strip?.children[selected] as HTMLElement | undefined
        if (!strip || !thumb) return
        const left = thumb.offsetLeft - strip.offsetLeft
        const right = left + thumb.offsetWidth
        if (left < strip.scrollLeft) strip.scrollLeft = left
        else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth
    }, [selected])

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <button
                ref={mainButtonRef}
                type="button"
                className="group relative block aspect-video w-full cursor-zoom-in bg-studio focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary-600"
                onClick={() => setLightboxOpen(true)}
                aria-label={`Ampliar foto ${selected + 1} de ${total}`}
            >
                <span key={selected} className={`absolute inset-0 ${swapped ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200' : ''}`}>
                    <Image
                        src={vehicle.images[selected] ?? vehicle.image}
                        alt={`${name}, foto ${selected + 1}`}
                        fill
                        className="object-contain"
                        priority={selected === 0}
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        placeholder={selected === 0 && vehicle.lqip ? 'blur' : undefined}
                        blurDataURL={selected === 0 ? vehicle.lqip : undefined}
                    />
                </span>

                <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-gray-900/85 px-3 py-1.5 text-sm font-medium text-white">
                    <MagnifyingGlassPlusIcon className="h-4 w-4" aria-hidden="true" />
                    Ampliar
                </span>

                {total > 1 && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-gray-900/85 px-3 py-1.5 text-sm tabular-nums text-white">
                        {`${selected + 1} / ${total}`}
                    </span>
                )}

                {vehicle.isNew && (
                    <span className="absolute left-4 top-4 z-10 rounded-md bg-primary-action px-3 py-1.5 text-sm font-semibold text-white">
                        RECIÉN LLEGADO
                    </span>
                )}
            </button>

            {total > 1 && (
                <div ref={stripRef} className="flex snap-x gap-2 overflow-x-auto p-3" role="group" aria-label="Fotos del vehículo">
                    {vehicle.images.map((src, index) => (
                        <button
                            key={`${index}-${src}`}
                            type="button"
                            className={`relative aspect-[4/3] w-24 shrink-0 snap-start overflow-hidden rounded-md bg-studio focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600 sm:w-[120px] ${index === selected ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
                            onClick={() => select(index)}
                            aria-label={`Ver foto ${index + 1}`}
                            aria-pressed={index === selected}
                        >
                            <Image src={src} alt="" fill className="object-cover" sizes="120px" />
                            {index === selected && (
                                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-primary-600" />
                            )}
                        </button>
                    ))}
                </div>
            )}

            <VehicleGalleryLightbox
                images={vehicle.images}
                isOpen={lightboxOpen}
                initialIndex={selected}
                onIndexChange={select}
                onClose={() => setLightboxOpen(false)}
                onCloseAutoFocus={(event) => {
                    event.preventDefault()
                    mainButtonRef.current?.focus()
                }}
            />
        </div>
    )
}
