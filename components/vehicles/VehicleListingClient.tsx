'use client'

import { useMemo, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { VehicleFilters as Filters, Vehicle } from '@/lib/types'
import { DEFAULT_VEHICLE_FILTERS } from '@/lib/constants/vehicleFilters'
import { filterVehicles, parseVehicleFilters, serializeVehicleFilters } from '@/lib/vehicleFiltering'
import { VehicleCard } from '@/components/vehicles/VehicleCard'
import { VehicleFilters } from '@/components/vehicles/VehicleFilters'

interface VehicleListingClientProps {
    /** Vehículos resueltos en el servidor — ya vienen en el HTML inicial (SEO). */
    initialVehicles: Vehicle[]
    /** true si la carga en el servidor falló; muestra el mensaje de error. */
    loadError?: boolean
}

function VehicleListingContent({ initialVehicles, loadError }: VehicleListingClientProps) {
    const searchParams = useSearchParams()

    // La URL es la única fuente de verdad: «Atrás», «Adelante» y los enlaces del menú
    // cambian los filtros sin desmontar este componente.
    const filters = useMemo(() => parseVehicleFilters(searchParams), [searchParams])

    // Next sincroniza history.pushState con useSearchParams sin volver a pedir la página.
    const setFilters = (next: Filters) => {
        const queryString = serializeVehicleFilters(next)
        if (queryString === serializeVehicleFilters(filters)) return
        window.history.pushState(null, '', queryString ? `/vehiculos?${queryString}` : '/vehiculos')
    }

    // Datos provistos por el servidor (sin fetch en cliente)
    const allVehicles = initialVehicles

    const filteredVehicles = filterVehicles(allVehicles, filters)
    const countRef = useRef<HTMLParagraphElement>(null)

    const clearFilters = () => {
        setFilters(DEFAULT_VEHICLE_FILTERS)
        countRef.current?.focus()
    }

    if (loadError) {
        return (
            <div className="flex flex-col gap-6 md:flex-row">
                <VehicleFilters
                    filters={filters}
                    onFiltersChange={setFilters}
                    resultCount={0}
                    allVehicles={[]}
                />
                <div className="flex-1">
                    <div className="rounded-lg bg-white p-6 shadow">
                        <p className="text-sm font-medium text-red-600">
                            No pudimos cargar el inventario. Refresca la página o vuelve en unos minutos.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-6 md:flex-row">
            {/* Filters Sidebar */}
            <VehicleFilters
                filters={filters}
                onFiltersChange={setFilters}
                resultCount={filteredVehicles.length}
                allVehicles={allVehicles}
            />

            {/* Vehicle Grid */}
            <div className="flex-1">
                {/* Results Count */}
                <div className="mb-4 flex items-center justify-between">
                    <p ref={countRef} tabIndex={-1} aria-live="polite" className="text-sm tabular-nums text-gray-600">
                        Mostrando {filteredVehicles.length} de {allVehicles.length} vehículos
                    </p>
                </div>

                {/* Grid */}
                {filteredVehicles.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                        {filteredVehicles.map((vehicle, idx) => (
                            <VehicleCard key={vehicle.id} vehicle={vehicle} priority={idx < 4} />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                        <p className="text-lg font-medium text-gray-900">
                            No encontramos vehículos con esos filtros.
                        </p>
                        <p className="mt-2 text-sm text-gray-600">
                            Prueba con otros criterios o explora todo nuestro stock.
                        </p>
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="btn-action mt-6"
                        >
                            Limpiar filtros
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export function VehicleListingClient(props: VehicleListingClientProps) {
    return (
        <Suspense fallback={<div className="text-center py-12">Cargando vehículos...</div>}>
            <VehicleListingContent {...props} />
        </Suspense>
    )
}
