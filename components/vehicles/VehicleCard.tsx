'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Vehicle } from '@/lib/types'
import { useState, useEffect } from 'react'
import { formatCurrency, formatKilometers, getWhatsAppUrl } from '@/lib/utils'
import siteConfig from '@/config'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
    CogIcon,
    TruckIcon,
    HeartIcon,
    ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid' // Added
import { useFavorites } from '@/store/useFavorites' // Added
import { useCompare } from '@/store/useCompare' // Added
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/solid'
import { VehicleStatusBadge } from './VehicleStatusBadge'

interface VehicleCardProps {
    vehicle: Vehicle
    priority?: boolean
}

export function VehicleCard({ vehicle, priority = false }: VehicleCardProps) {
    const whatsappUrl = getWhatsAppUrl(
        siteConfig.contact.whatsapp,
        `Hola, me interesa el ${vehicle.brand} ${vehicle.model}${vehicle.version ? ` ${vehicle.version}` : ''} ${vehicle.year}`
    )

    // Favorites Store
    const { isFavorite, toggleFavorite } = useFavorites()
    const [isFav, setIsFav] = useState(false)
    const [mounted, setMounted] = useState(false)

    // Compare Store
    const { isInCompare, toggleCompare } = useCompare()
    const isComparing = mounted ? isInCompare(vehicle.id) : false

    // Handle hydration mismatch for local storage
    useEffect(() => {
        setMounted(true)
        setIsFav(isFavorite(vehicle.id))
    }, [isFavorite, vehicle.id])

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(vehicle)
        setIsFav(!isFav)
    }

    const handleCompareClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        toggleCompare(vehicle)
    }

    return (
        <Card className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 shadow-none transition-shadow duration-300 hover:shadow-xl">
            {/* Image Section */}
            <div className="relative aspect-[4/3] overflow-hidden bg-studio">
                <Image
                    src={vehicle.image}
                    alt={`${vehicle.brand} ${vehicle.model}${vehicle.version ? ` ${vehicle.version}` : ''} ${vehicle.year}`}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority={priority}
                    placeholder={vehicle.lqip ? 'blur' : undefined}
                    blurDataURL={vehicle.lqip}
                />

                {/* Badge */}
                {vehicle.isNew && (!vehicle.status || vehicle.status === 'available') && (
                    <span className="absolute left-3 top-3 rounded-md bg-primary-500 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow">
                        RECIÉN LLEGADO
                    </span>
                )}
                <VehicleStatusBadge status={vehicle.status} className="absolute left-3 top-3 shadow" />

                {/* Quick Actions: always visible so touch and keyboard users find them */}
                <div className="absolute top-3 right-3 flex gap-1.5">
                    <button
                        type="button"
                        onClick={handleFavoriteClick}
                        className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center shadow hover:bg-white hover:text-red-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
                        aria-pressed={mounted && isFav}
                        aria-label={mounted && isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                    >
                        {mounted && isFav ? (
                            <HeartIconSolid className="w-5 h-5 text-red-500" />
                        ) : (
                            <HeartIcon className="w-5 h-5" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={handleCompareClick}
                        className={`w-10 h-10 backdrop-blur-sm rounded-full flex items-center justify-center shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${isComparing ? 'bg-gray-900 text-white hover:bg-gray-700' : 'bg-white/95 hover:bg-white hover:text-primary-600'}`}
                        aria-pressed={isComparing}
                        aria-label={isComparing ? 'Quitar del comparador' : 'Agregar al comparador'}
                    >
                        <ArrowsRightLeftIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <CardContent className="flex flex-1 flex-col border-t-4 border-gray-900 p-4">
                {/* Brand + Model */}
                <h3 className="display mb-1 text-base text-gray-900">
                    {vehicle.brand} {vehicle.model}
                </h3>

                {/* Version + Year */}
                <p className="mb-3 text-sm text-gray-500">
                    {vehicle.version ? `${vehicle.version} · ` : ''}{vehicle.year}
                </p>

                {/* Specs — km + transmisión (año ya está arriba) */}
                <div className="mb-3 flex items-center gap-3 text-xs tabular-nums text-gray-600">
                    <span className="flex items-center gap-1">
                        <TruckIcon className="h-3.5 w-3.5 shrink-0" />
                        {formatKilometers(vehicle.km)}
                    </span>
                    {vehicle.transmission && (
                        <>
                            <span className="text-gray-300">·</span>
                            <span className="flex items-center gap-1">
                                <CogIcon className="h-3.5 w-3.5 shrink-0" />
                                {vehicle.transmission}
                            </span>
                        </>
                    )}
                </div>

                <div className="mt-auto border-t border-gray-100 pt-3">
                    {/* Price */}
                    <p className="display text-2xl tabular-nums text-primary-700">
                        {formatCurrency(vehicle.price)}
                    </p>
                    <p className="mt-1 mb-3 text-xs text-gray-500">
                        Desde aprox. {formatCurrency(vehicle.monthlyPayment)}/mes
                        <span className="block text-[11px] leading-tight text-gray-500">
                            {siteConfig.loanSimulation.disclaimerShort}
                        </span>
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2">
                        <Link href={`/vehiculos/${vehicle.slug}`} className="btn-action flex-1">
                            Ver Vehículo
                        </Link>
                        <Button
                            variant="secondary"
                            size="icon"
                            asChild
                            className="border-[#25D366] text-[#25D366] hover:bg-[#25D366] hover:text-white shrink-0"
                        >
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Consultar por WhatsApp">
                                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                            </a>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
