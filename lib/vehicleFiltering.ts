// Pure catalog filtering helpers. No Sanity or next-sanity imports, so Jest can load them.
import { VEHICLE_CATEGORIES } from '@/lib/constants/vehicleCategories'
import { DEFAULT_VEHICLE_FILTERS } from '@/lib/constants/vehicleFilters'
import type { Vehicle, VehicleFilters } from '@/lib/types'

export interface CategoryOption {
    slug: string
    label: string
    count: number
}

export function normalizeFilterValue(value: string | null | undefined): string {
    return (value ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
}

const NUMERIC_FILTERS = ['priceMin', 'priceMax', 'yearMin', 'yearMax', 'kmMax', 'paymentMax'] as const

/** URL names; only the payment limit uses a Spanish key, the rest keep their historic names. */
const URL_KEYS: Record<(typeof NUMERIC_FILTERS)[number], string> = {
    priceMin: 'priceMin',
    priceMax: 'priceMax',
    yearMin: 'yearMin',
    yearMax: 'yearMax',
    kmMax: 'kmMax',
    paymentMax: 'cuotaMax',
}

/** Monthly payment limits offered to shoppers, in CLP. */
export const PAYMENT_LIMITS = [250_000, 350_000, 500_000, 700_000] as const

export interface PaymentOption {
    value: number
    count: number
}

/** Limits that narrow the stock: each one adds vehicles over the previous and none returns everything. */
export function getPaymentOptions(vehicles: Pick<Vehicle, 'monthlyPayment'>[]): PaymentOption[] {
    const options: PaymentOption[] = []
    for (const value of PAYMENT_LIMITS) {
        const count = vehicles.filter((vehicle) => vehicle.monthlyPayment <= value).length
        const previous = options[options.length - 1]?.count ?? 0
        if (count > previous && count < vehicles.length) options.push({ value, count })
    }
    return options
}

export function parseVehicleFilters(params: Pick<URLSearchParams, 'get' | 'getAll'>): VehicleFilters {
    const filters: VehicleFilters = {
        ...DEFAULT_VEHICLE_FILTERS,
        categories: params.getAll('category').map(normalizeFilterValue),
        brands: params.getAll('brand'),
        transmissions: params.getAll('transmission'),
        fuelTypes: params.getAll('fuel'),
    }

    for (const key of NUMERIC_FILTERS) {
        const value = params.get(URL_KEYS[key])
        if (value && Number.isFinite(Number(value))) filters[key] = Number(value)
    }

    return filters
}

/** Query string without `?`. Default values are omitted. */
export function serializeVehicleFilters(filters: VehicleFilters): string {
    const params = new URLSearchParams()

    filters.categories.forEach((category) => params.append('category', category))
    filters.brands.forEach((brand) => params.append('brand', brand))
    for (const key of NUMERIC_FILTERS) {
        if (filters[key] !== DEFAULT_VEHICLE_FILTERS[key]) params.set(URL_KEYS[key], String(filters[key]))
    }
    filters.transmissions.forEach((transmission) => params.append('transmission', transmission))
    filters.fuelTypes.forEach((fuel) => params.append('fuel', fuel))

    return params.toString()
}

export function filterVehicles(vehicles: Vehicle[], filters: VehicleFilters): Vehicle[] {
    return vehicles.filter((vehicle) => {
        if (filters.categories.length > 0 && !filters.categories.includes(normalizeFilterValue(vehicle.category))) {
            return false
        }
        if (filters.brands.length > 0 && !filters.brands.includes(vehicle.brand.toLowerCase())) {
            return false
        }
        if (vehicle.price < filters.priceMin || vehicle.price > filters.priceMax) return false
        if (vehicle.year < filters.yearMin || vehicle.year > filters.yearMax) return false
        if (vehicle.km > filters.kmMax) return false
        if (filters.paymentMax > 0 && vehicle.monthlyPayment > filters.paymentMax) return false
        if (
            filters.transmissions.length > 0 &&
            !filters.transmissions.includes(vehicle.transmission.toLowerCase().replace('á', 'a'))
        ) {
            return false
        }
        if (
            filters.fuelTypes.length > 0 &&
            !filters.fuelTypes.includes(vehicle.fuelType.toLowerCase().replace('é', 'e'))
        ) {
            return false
        }
        return true
    })
}

function toLabel(category: string): string {
    const trimmed = category.trim()
    if (normalizeFilterValue(trimmed) === 'suv') return 'SUV'
    return trimmed.charAt(0).toLocaleUpperCase('es-CL') + trimmed.slice(1).toLocaleLowerCase('es-CL')
}

const CATALOG_ORDER = VEHICLE_CATEGORIES.map((category) => normalizeFilterValue(category))

function catalogPosition(slug: string): number {
    const index = CATALOG_ORDER.indexOf(slug)
    return index === -1 ? CATALOG_ORDER.length : index
}

/** Categories that have stock, with their counts. Vehicles without a category are left out. */
export function getCategoryOptions(vehicles: Pick<Vehicle, 'category'>[]): CategoryOption[] {
    const options = new Map<string, CategoryOption>()

    for (const { category } of vehicles) {
        const slug = normalizeFilterValue(category)
        if (!slug) continue
        const option = options.get(slug)
        if (option) option.count += 1
        else options.set(slug, { slug, label: toLabel(category as string), count: 1 })
    }

    return Array.from(options.values()).sort(
        (a, b) => catalogPosition(a.slug) - catalogPosition(b.slug) || a.slug.localeCompare(b.slug)
    )
}
