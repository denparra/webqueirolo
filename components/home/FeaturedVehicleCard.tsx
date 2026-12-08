'use client'

import Image from 'next/image'
import Link from 'next/link'
import { TruckIcon } from '@heroicons/react/24/outline'
import type { FeaturedVehicle } from '@/lib/featured-vehicles'
import siteConfig from '@/config'
import { formatCurrency, formatKilometers } from '@/lib/utils'

interface FeaturedVehicleCardProps {
  vehicle: FeaturedVehicle
  priority?: boolean
}

export function FeaturedVehicleCard({ vehicle, priority = false }: FeaturedVehicleCardProps) {
  const badge = vehicle.isNew
    ? 'RECIÉN LLEGADO'
    : vehicle.category || null

  return (
    <Link
      href={`/vehiculos/${vehicle.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
        {vehicle.image ? (
          <Image
            src={vehicle.image}
            alt={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
            fill
            priority={priority}
            className="object-contain transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            placeholder={vehicle.lqip ? 'blur' : undefined}
            blurDataURL={vehicle.lqip}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100">
            <span className="text-sm text-gray-400">Sin imagen</span>
          </div>
        )}

        {/* Badge */}
        {badge && (
          <span className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-wide shadow ${
            vehicle.isNew
              ? 'bg-primary-500 text-white'
              : 'bg-white/90 text-gray-700 backdrop-blur-sm'
          }`}>
            {badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col border-t-4 border-gray-900 p-4 transition-colors group-hover:border-primary-500">
        {/* Title + version/year */}
        <h3 className="display text-base text-gray-900">
          {vehicle.brand} {vehicle.model}
        </h3>
        <p className="mb-3 text-sm text-gray-500">
          {vehicle.version ? `${vehicle.version} · ` : ''}{vehicle.year}
        </p>

        {/* Specs row — km + transmisión (año ya está arriba) */}
        <div className="mb-3 flex items-center gap-2 text-xs tabular-nums text-gray-600">
          <span className="flex items-center gap-1">
            <TruckIcon className="h-3.5 w-3.5 shrink-0" />
            {formatKilometers(vehicle.km)}
          </span>
          {vehicle.transmission && (
            <>
              <span className="text-gray-300">·</span>
              <span className="capitalize">{vehicle.transmission}</span>
            </>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto flex items-end justify-between border-t border-gray-100 pt-3">
          <div>
            <p className="display text-2xl tabular-nums text-primary-700">{formatCurrency(vehicle.price)}</p>
            <p className="mt-1 text-xs text-gray-500">
              Desde aprox. {formatCurrency(vehicle.monthlyPayment)}/mes
              <span className="block text-[11px] leading-tight">{siteConfig.loanSimulation.disclaimerShort}</span>
            </p>
          </div>
          <span className="text-sm font-medium text-primary-500 transition-colors group-hover:text-primary-600 shrink-0 ml-2">
            Ver &rarr;
          </span>
        </div>
      </div>
    </Link>
  )
}
