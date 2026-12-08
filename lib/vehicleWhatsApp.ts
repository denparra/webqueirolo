import siteConfig from '@/config'
import { formatCurrency } from '@/lib/utils'
import type { Vehicle } from '@/lib/types'

type InquiryVehicle = Pick<Vehicle, 'brand' | 'model' | 'year' | 'price' | 'slug'> & { version?: string }

/** Message sent to the dealer so the salesperson knows at once which unit is being asked about. */
export function getVehicleInquiryMessage(vehicle: InquiryVehicle): string {
    const name = [vehicle.brand, vehicle.model, vehicle.version, vehicle.year].filter(Boolean).join(' ')
    return `Hola, me interesa el ${name} (${formatCurrency(vehicle.price)}): ${siteConfig.url}/vehiculos/${vehicle.slug}`
}
