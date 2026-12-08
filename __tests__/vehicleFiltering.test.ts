/**
 * @jest-environment node
 */
import {
    filterVehicles,
    getCategoryOptions,
    normalizeFilterValue,
    parseVehicleFilters,
    serializeVehicleFilters,
} from '@/lib/vehicleFiltering'
import { DEFAULT_VEHICLE_FILTERS } from '@/lib/constants/vehicleFilters'
import type { Vehicle } from '@/lib/types'

let nextId = 0
function vehicle(overrides: Partial<Vehicle> = {}): Vehicle {
    nextId += 1
    return {
        id: String(nextId),
        slug: `v-${nextId}`,
        brand: 'TOYOTA',
        model: 'Model',
        year: 2020,
        price: 10_000_000,
        monthlyPayment: 1,
        km: 50_000,
        transmission: 'Automático',
        fuelType: 'Gasolina',
        image: '/x.jpg',
        images: ['/x.jpg'],
        isNew: false,
        specs: { drivetrain: '4x2', seating: 5, doors: 5 },
        features: [],
        category: 'SUV',
        ...overrides,
    }
}

const filters = (overrides: Partial<typeof DEFAULT_VEHICLE_FILTERS> = {}) => ({
    ...DEFAULT_VEHICLE_FILTERS,
    ...overrides,
})

describe('normalizeFilterValue', () => {
    it.each([
        ['SEDÁN', 'sedan'],
        ['COUPÉ', 'coupe'],
        [' Diésel ', 'diesel'],
        [null, ''],
        [undefined, ''],
    ])('normalizes %p to %p', (input, expected) => {
        expect(normalizeFilterValue(input)).toBe(expected)
    })
})

describe('filterVehicles', () => {
    const suv = vehicle({ category: 'SUV', brand: 'FORD' })
    const sedan = vehicle({ category: 'SEDÁN', brand: 'SUBARU' })
    const uncategorized = vehicle({ category: undefined, brand: 'SUBARU' })
    const all = [suv, sedan, uncategorized]

    it('keeps every vehicle when no category is selected', () => {
        expect(filterVehicles(all, filters())).toEqual(all)
    })

    it('filters by category, ignoring accents', () => {
        expect(filterVehicles(all, filters({ categories: ['suv'] }))).toEqual([suv])
        expect(filterVehicles(all, filters({ categories: ['sedan'] }))).toEqual([sedan])
    })

    it('combines category and brand', () => {
        expect(filterVehicles(all, filters({ categories: ['suv'], brands: ['subaru'] }))).toEqual([])
    })

    it('keeps the previous brand filter behaviour', () => {
        expect(filterVehicles(all, filters({ brands: ['ford'] }))).toEqual([suv])
    })

    it('keeps the previous price, year and mileage filters', () => {
        const cheap = vehicle({ price: 6_000_000 })
        const old = vehicle({ year: 2011 })
        const used = vehicle({ km: 190_000 })
        const list = [cheap, old, used]
        expect(filterVehicles(list, filters({ priceMin: 7_000_000 }))).toEqual([old, used])
        expect(filterVehicles(list, filters({ priceMax: 7_000_000 }))).toEqual([cheap])
        expect(filterVehicles(list, filters({ yearMin: 2015 }))).toEqual([cheap, used])
        expect(filterVehicles(list, filters({ yearMax: 2015 }))).toEqual([old])
        expect(filterVehicles(list, filters({ kmMax: 100_000 }))).toEqual([cheap, old])
    })

    it('keeps accent folding for transmission and fuel', () => {
        const auto = vehicle({ transmission: 'Automático', fuelType: 'Diésel' })
        const manual = vehicle({ transmission: 'Manual', fuelType: 'Gasolina' })
        expect(filterVehicles([auto, manual], filters({ transmissions: ['automatico'] }))).toEqual([auto])
        expect(filterVehicles([auto, manual], filters({ fuelTypes: ['diesel'] }))).toEqual([auto])
    })
})

describe('getCategoryOptions', () => {
    const of = (category: string | undefined, count: number) =>
        Array.from({ length: count }, () => vehicle({ category }))

    it('counts only categories with stock, in catalog order', () => {
        const stock = [
            ...of('COMERCIAL', 1),
            ...of('HATCHBACK', 1),
            ...of('SEDÁN', 2),
            ...of('CAMIONETA', 4),
            ...of('SUV', 7),
            ...of(undefined, 1),
        ]
        expect(getCategoryOptions(stock)).toEqual([
            { slug: 'suv', label: 'SUV', count: 7 },
            { slug: 'camioneta', label: 'Camioneta', count: 4 },
            { slug: 'sedan', label: 'Sedán', count: 2 },
            { slug: 'hatchback', label: 'Hatchback', count: 1 },
            { slug: 'comercial', label: 'Comercial', count: 1 },
        ])
    })

    it('puts unknown categories last, alphabetically', () => {
        const options = getCategoryOptions([...of('Zeta', 1), ...of('Casa rodante', 1), ...of('SUV', 1)])
        expect(options.map((option) => option.slug)).toEqual(['suv', 'casa rodante', 'zeta'])
    })
})

describe('filters in the URL', () => {
    it('returns the defaults for an empty query', () => {
        expect(parseVehicleFilters(new URLSearchParams(''))).toEqual(DEFAULT_VEHICLE_FILTERS)
        expect(serializeVehicleFilters(DEFAULT_VEHICLE_FILTERS)).toBe('')
    })

    it('round-trips every filter, including a zero kilometre limit', () => {
        const filters = {
            ...DEFAULT_VEHICLE_FILTERS,
            categories: ['suv', 'camioneta'],
            brands: ['mazda'],
            priceMin: 6_000_000,
            priceMax: 20_000_000,
            yearMin: 2015,
            yearMax: 2022,
            kmMax: 0,
            transmissions: ['automatico'],
            fuelTypes: ['diesel'],
        }

        const query = serializeVehicleFilters(filters)

        expect(parseVehicleFilters(new URLSearchParams(query))).toEqual(filters)
    })

    it('normalizes categories and ignores non numeric limits', () => {
        const parsed = parseVehicleFilters(new URLSearchParams('category=SED%C3%81N&priceMin=abc'))

        expect(parsed.categories).toEqual(['sedan'])
        expect(parsed.priceMin).toBe(DEFAULT_VEHICLE_FILTERS.priceMin)
    })
})
