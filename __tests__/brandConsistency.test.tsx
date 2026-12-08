/**
 * @jest-environment node
 */
import tailwindConfig from '../tailwind.config'
import { buttonVariants } from '@/components/ui/button'
import { getVehicleInquiryMessage } from '@/lib/vehicleWhatsApp'
import {
    filterVehicles,
    getPaymentOptions,
    parseVehicleFilters,
    serializeVehicleFilters,
} from '@/lib/vehicleFiltering'
import { DEFAULT_VEHICLE_FILTERS } from '@/lib/constants/vehicleFilters'
import type { Vehicle } from '@/lib/types'

const LOGO_RED = '#EB0404'

describe('brand colour', () => {
    it('uses the red sampled from the logo as the main brand colour', () => {
        const colors = tailwindConfig.theme?.extend?.colors as Record<string, Record<string, string>>
        expect(colors.primary['500']).toBe(LOGO_RED)
    })

    it('renders primary buttons with a flat colour, not a gradient', () => {
        expect(buttonVariants({ variant: 'primary' })).not.toContain('gradient')
        expect(buttonVariants({ variant: 'default' })).not.toContain('gradient')
    })

    it('keeps the WhatsApp button still on hover', () => {
        expect(buttonVariants({ variant: 'whatsapp' })).toContain('bg-[#25D366]')
        expect(buttonVariants({ variant: 'whatsapp' })).not.toContain('scale')
    })
})

describe('getVehicleInquiryMessage', () => {
    it('names the vehicle, its price and its public link', () => {
        const message = getVehicleInquiryMessage(
            { brand: 'TOYOTA', model: 'RAV4', version: '2.0 LUJO', year: 2018, price: 12_480_000, slug: 'toyota-rav4' },
        )
        expect(message).toBe(
            'Hola, me interesa el TOYOTA RAV4 2.0 LUJO 2018 ($12.480.000): https://www.queirolo.cl/vehiculos/toyota-rav4'
        )
    })

    it('omits a missing version', () => {
        const message = getVehicleInquiryMessage({ brand: 'KIA', model: 'MORNING', year: 2020, price: 7_980_000, slug: 'kia' })
        expect(message).toContain('el KIA MORNING 2020 ($7.980.000)')
    })
})

describe('monthly payment filter', () => {
    const v = (monthlyPayment: number) => ({ ...base, id: String(monthlyPayment), monthlyPayment }) as Vehicle
    const base = { brand: 'X', price: 10_000_000, year: 2020, km: 10_000, transmission: 'Manual', fuelType: 'Gasolina' }
    const vehicles = [v(200_000), v(300_000), v(450_000), v(800_000)]

    it('is off by default', () => {
        expect(DEFAULT_VEHICLE_FILTERS.paymentMax).toBe(0)
        expect(filterVehicles(vehicles, DEFAULT_VEHICLE_FILTERS)).toHaveLength(4)
    })

    it('keeps only vehicles whose reference payment fits', () => {
        const filtered = filterVehicles(vehicles, { ...DEFAULT_VEHICLE_FILTERS, paymentMax: 350_000 })
        expect(filtered.map((x) => x.monthlyPayment)).toEqual([200_000, 300_000])
    })

    it('round-trips through the URL as cuotaMax', () => {
        const query = serializeVehicleFilters({ ...DEFAULT_VEHICLE_FILTERS, paymentMax: 350_000 })
        expect(query).toBe('cuotaMax=350000')
        expect(parseVehicleFilters(new URLSearchParams(query)).paymentMax).toBe(350_000)
    })

    it('offers only limits that narrow the stock without emptying it', () => {
        expect(getPaymentOptions(vehicles)).toEqual([
            { value: 250_000, count: 1 },
            { value: 350_000, count: 2 },
            { value: 500_000, count: 3 },
        ])
    })
})
