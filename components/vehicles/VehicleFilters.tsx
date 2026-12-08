'use client'

import { useEffect, useState, useMemo } from 'react'
import { VehicleFilters as Filters, Vehicle } from '@/lib/types'
import {
    DEFAULT_VEHICLE_FILTERS,
    VEHICLE_FILTERS_KM_STEP,
    VEHICLE_FILTERS_PRICE_STEP,
    VEHICLE_FILTERS_YEAR_MAX_DEFAULT,
} from '@/lib/constants/vehicleFilters'
import { formatCurrency } from '@/lib/utils'
import { getCategoryOptions, getPaymentOptions } from '@/lib/vehicleFiltering'
import siteConfig from '@/config'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { XMarkIcon, FunnelIcon } from '@heroicons/react/24/outline'

interface VehicleFiltersProps {
    filters: Filters
    onFiltersChange: (filters: Filters) => void
    resultCount: number
    allVehicles: Vehicle[]
}

const VISIBLE_BRANDS = 5

export function VehicleFilters({ filters, onFiltersChange, resultCount, allVehicles = [] }: VehicleFiltersProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [showAllBrands, setShowAllBrands] = useState(false)

    // Mobile drawer: close on Escape and keep the page behind it from scrolling.
    useEffect(() => {
        if (!isOpen) return
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false)
        }
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        window.addEventListener('keydown', onKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [isOpen])

    // Compute filter options dynamically from actual vehicles
    const categoryOptions = useMemo(() => getCategoryOptions(allVehicles), [allVehicles])
    const paymentOptions = useMemo(() => getPaymentOptions(allVehicles), [allVehicles])

    const brandOptions = useMemo(() => {
        if (!allVehicles || !allVehicles.length) return []
        const brands = Array.from(new Set(allVehicles.map((v) => v.brand)))
        return brands
            .map((brand) => ({
                id: brand.toLowerCase(),
                name: brand,
                count: allVehicles.filter((v) => v.brand.toLowerCase() === brand.toLowerCase()).length,
            }))
            .sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }))
    }, [allVehicles])

    const transmissionOptions = useMemo(() => {
        if (!allVehicles || !allVehicles.length) return []
        const options = [
            { id: 'automatico', name: 'Automático', aliases: ['automático', 'automatica', 'automática', 'auto'] },
            { id: 'manual', name: 'Manual', aliases: ['manual'] },
        ]
        return options
            .map((opt) => ({
                ...opt,
                count: allVehicles.filter((v) =>
                    opt.aliases.some(alias => v.transmission.toLowerCase().includes(alias))
                ).length,
            }))
            .filter((opt) => opt.count > 0)
    }, [allVehicles])

    const fuelTypeOptions = useMemo(() => {
        if (!allVehicles || !allVehicles.length) return []
        const options = [
            { id: 'gasolina', name: 'Gasolina', aliases: ['gasolina', 'bencina', 'nafta'] },
            { id: 'diesel', name: 'Diésel', aliases: ['diesel', 'diésel', 'petroleo'] },
            { id: 'hibrido', name: 'Híbrido', aliases: ['hibrido', 'híbrido', 'hybrid'] },
            { id: 'electrico', name: 'Eléctrico', aliases: ['electrico', 'eléctrico', 'electric'] },
        ]
        return options
            .map((opt) => ({
                ...opt,
                count: allVehicles.filter((v) =>
                    opt.aliases.some(alias => v.fuelType.toLowerCase().includes(alias))
                ).length,
            }))
            .filter((opt) => opt.count > 0)
    }, [allVehicles])

    const toggleCategory = (slug: string) => {
        const categories = filters.categories.includes(slug)
            ? filters.categories.filter((c) => c !== slug)
            : [...filters.categories, slug]
        onFiltersChange({ ...filters, categories })
    }

    const toggleBrand = (brandId: string) => {
        const newBrands = filters.brands.includes(brandId)
            ? filters.brands.filter((b) => b !== brandId)
            : [...filters.brands, brandId]
        onFiltersChange({ ...filters, brands: newBrands })
    }

    const toggleTransmission = (transId: string) => {
        const newTrans = filters.transmissions.includes(transId)
            ? filters.transmissions.filter((t) => t !== transId)
            : [...filters.transmissions, transId]
        onFiltersChange({ ...filters, transmissions: newTrans })
    }

    const toggleFuelType = (fuelId: string) => {
        const newFuel = filters.fuelTypes.includes(fuelId)
            ? filters.fuelTypes.filter((f) => f !== fuelId)
            : [...filters.fuelTypes, fuelId]
        onFiltersChange({ ...filters, fuelTypes: newFuel })
    }

    const clearAllFilters = () => {
        onFiltersChange({
            categories: [],
            brands: [],
            priceMin: DEFAULT_VEHICLE_FILTERS.priceMin,
            priceMax: DEFAULT_VEHICLE_FILTERS.priceMax,
            yearMin: DEFAULT_VEHICLE_FILTERS.yearMin,
            yearMax: VEHICLE_FILTERS_YEAR_MAX_DEFAULT,
            kmMax: DEFAULT_VEHICLE_FILTERS.kmMax,
            paymentMax: 0,
            transmissions: [],
            fuelTypes: [],
        })
    }

    const hasActiveFilters =
        filters.categories.length > 0 ||
        filters.brands.length > 0 ||
        filters.transmissions.length > 0 ||
        filters.fuelTypes.length > 0 ||
        filters.priceMin !== DEFAULT_VEHICLE_FILTERS.priceMin ||
        filters.priceMax !== DEFAULT_VEHICLE_FILTERS.priceMax ||
        filters.yearMin !== DEFAULT_VEHICLE_FILTERS.yearMin ||
        filters.yearMax !== VEHICLE_FILTERS_YEAR_MAX_DEFAULT ||
        filters.kmMax !== DEFAULT_VEHICLE_FILTERS.kmMax ||
        filters.paymentMax !== 0

    const filterContent = (
        <>
            <div className="mb-6 flex items-baseline justify-between gap-3">
                <h2 className="display hidden text-xl text-gray-900 md:block">Filtrar resultados</h2>
                {hasActiveFilters && (
                    <button
                        onClick={clearAllFilters}
                        className="ml-auto shrink-0 whitespace-nowrap text-sm font-medium text-gray-700 underline underline-offset-4 hover:text-gray-900"
                    >
                        Limpiar Todo
                    </button>
                )}
            </div>

            <div className="space-y-6">
                {/* Category Filter */}
                {categoryOptions.length > 0 && (
                    <fieldset>
                        <legend className="mb-3 block font-medium text-gray-900">Categoría</legend>
                        <div className="flex flex-wrap gap-2">
                            {categoryOptions.map((category) => (
                                <label
                                    key={category.slug}
                                    className="cursor-pointer rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-700 transition-colors has-[:checked]:border-gray-900 has-[:checked]:bg-gray-900 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-600 has-[:focus-visible]:ring-offset-2"
                                >
                                    <input
                                        type="checkbox"
                                        checked={filters.categories.includes(category.slug)}
                                        onChange={() => toggleCategory(category.slug)}
                                        className="sr-only"
                                    />
                                    {category.label} ({category.count})
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}

                {/* Monthly payment filter */}
                {paymentOptions.length > 0 && (
                    <fieldset>
                        <legend className="mb-1 block font-medium text-gray-900">Cuota mensual</legend>
                        <p className="mb-3 text-xs text-gray-500">{siteConfig.loanSimulation.disclaimerShort}</p>
                        <div className="flex flex-wrap gap-2">
                            {paymentOptions.map((option) => (
                                <label
                                    key={option.value}
                                    className="cursor-pointer rounded-full border border-gray-300 px-3 py-1.5 text-sm tabular-nums text-gray-700 transition-colors has-[:checked]:border-gray-900 has-[:checked]:bg-gray-900 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-600 has-[:focus-visible]:ring-offset-2"
                                >
                                    <input
                                        type="checkbox"
                                        checked={filters.paymentMax === option.value}
                                        onChange={() =>
                                            onFiltersChange({
                                                ...filters,
                                                paymentMax: filters.paymentMax === option.value ? 0 : option.value,
                                            })
                                        }
                                        className="sr-only"
                                    />
                                    Hasta {formatCurrency(option.value)} ({option.count})
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}

                {/* Brand Filter */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Marca</label>
                    <div className="space-y-2">
                        {brandOptions
                            .filter((brand, index) => showAllBrands || index < VISIBLE_BRANDS || filters.brands.includes(brand.id))
                            .map((brand) => (
                            <label key={brand.id} className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={filters.brands.includes(brand.id)}
                                    onChange={() => toggleBrand(brand.id)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm text-gray-700">{brand.name}</span>
                                <span className="text-xs text-gray-500">({brand.count})</span>
                            </label>
                        ))}
                    </div>
                    {brandOptions.length > VISIBLE_BRANDS && (
                        <button
                            type="button"
                            onClick={() => setShowAllBrands((value) => !value)}
                            aria-expanded={showAllBrands}
                            className="mt-3 text-sm font-medium text-gray-900 underline underline-offset-4 hover:text-primary-700"
                        >
                            {showAllBrands ? 'Ver menos marcas' : `Ver todas las marcas (${brandOptions.length})`}
                        </button>
                    )}
                </div>

                {/* Price Range */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Precio (CLP)</label>
                    <Slider
                        value={[filters.priceMin, filters.priceMax]}
                        onValueChange={([min, max]) =>
                            onFiltersChange({ ...filters, priceMin: min, priceMax: max })
                        }
                        min={DEFAULT_VEHICLE_FILTERS.priceMin}
                        max={DEFAULT_VEHICLE_FILTERS.priceMax}
                        step={VEHICLE_FILTERS_PRICE_STEP}
                        className="mb-3"
                    />
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{formatCurrency(filters.priceMin)}</span>
                        <span>{formatCurrency(filters.priceMax)}</span>
                    </div>
                </div>

                {/* Year Range */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Año</label>
                    <Slider
                        value={[filters.yearMin, filters.yearMax]}
                        onValueChange={([min, max]) =>
                            onFiltersChange({ ...filters, yearMin: min, yearMax: max })
                        }
                        min={DEFAULT_VEHICLE_FILTERS.yearMin}
                        max={VEHICLE_FILTERS_YEAR_MAX_DEFAULT}
                        step={1}
                        className="mb-3"
                    />
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{filters.yearMin}</span>
                        <span>{filters.yearMax}</span>
                    </div>
                </div>

                {/* Kilometers */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Kilometraje Máximo</label>
                    <Slider
                        value={[filters.kmMax]}
                        onValueChange={([max]) => onFiltersChange({ ...filters, kmMax: max })}
                        min={0}
                        max={DEFAULT_VEHICLE_FILTERS.kmMax}
                        step={VEHICLE_FILTERS_KM_STEP}
                        className="mb-3"
                    />
                    <div className="text-sm text-gray-600">
                        Hasta {filters.kmMax.toLocaleString('es-CL')} km
                    </div>
                </div>

                {/* Transmission */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Transmisión</label>
                    <div className="space-y-2">
                        {transmissionOptions.map((trans) => (
                            <label key={trans.id} className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={filters.transmissions.includes(trans.id)}
                                    onChange={() => toggleTransmission(trans.id)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm text-gray-700">{trans.name}</span>
                                <span className="text-xs text-gray-500">({trans.count})</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Fuel Type */}
                <div>
                    <label className="mb-3 block font-medium text-gray-900">Combustible</label>
                    <div className="space-y-2">
                        {fuelTypeOptions.map((fuel) => (
                            <label key={fuel.id} className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={filters.fuelTypes.includes(fuel.id)}
                                    onChange={() => toggleFuelType(fuel.id)}
                                    className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm text-gray-700">{fuel.name}</span>
                                <span className="text-xs text-gray-500">({fuel.count})</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* Apply Button (Mobile) */}
            <div className="sticky -bottom-6 -mx-6 -mb-6 mt-6 border-t border-gray-200 bg-white px-6 py-4 md:hidden">
                <Button variant="default" className="w-full" onClick={() => setIsOpen(false)}>
                    Ver {resultCount} Vehículos
                </Button>
            </div>
        </>
    )

    return (
        <>
            {/* Mobile Filter Button */}
            <div className="mb-4 md:hidden">
                <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <FunnelIcon className="mr-2 h-5 w-5" />
                    Filtros {hasActiveFilters && `(${resultCount})`}
                </Button>
            </div>

            {/* Desktop Sidebar */}
            <aside className="hidden w-full self-start rounded-xl border border-gray-200 bg-white p-6 md:block md:w-72 md:shrink-0">
                {filterContent}
            </aside>

            {/* Mobile Drawer */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-[60] md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mobile-filters-title"
                >
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
                    <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-6">
                        <div className="mb-2 flex items-center justify-between">
                            <h2 id="mobile-filters-title" className="display text-xl text-gray-900">Filtros</h2>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Cerrar filtros"
                                className="rounded-full p-2 hover:bg-gray-100"
                            >
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        </div>
                        {filterContent}
                    </div>
                </div>
            )}
        </>
    )
}
