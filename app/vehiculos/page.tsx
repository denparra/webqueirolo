import { getVehicles } from '@/lib/vehicles'
import { describeSanityError } from '@/lib/sanityErrors'
import { Vehicle } from '@/lib/types'
import { VehicleListingClient } from '@/components/vehicles/VehicleListingClient'
import { SchemaScript } from '@/components/shared/SchemaScript'
import { PageHeader } from '@/components/shared/PageHeader'
import { generateVehicleListSchema } from '@/lib/seo'

// ISR: el listado se revalida con la misma cadencia que el fetch de Sanity.
export const revalidate = 60

export default async function VehiculosPage() {
    let vehicles: Vehicle[] = []
    let loadError = false

    try {
        vehicles = await getVehicles()
    } catch (error) {
        console.error('[VehiculosPage] Error cargando vehículos:', describeSanityError(error))
        loadError = true
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* JSON-LD: lista de vehículos (datos estructurados para Google) */}
            {!loadError && vehicles.length > 0 && (
                <SchemaScript schema={generateVehicleListSchema(vehicles)} />
            )}

            <PageHeader
                title="Nuestros vehículos"
                description="Explora nuestro stock actual, seleccionado con estándares de calidad."
            >
                {!loadError && vehicles.length > 0 && (
                    <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-gray-900">
                        <span className="tabular-nums">{vehicles.length}</span>{' '}
                        {vehicles.length === 1 ? 'auto disponible' : 'autos disponibles'}
                    </p>
                )}
            </PageHeader>

            <div className="container mx-auto px-4 py-8">
                <VehicleListingClient initialVehicles={vehicles} loadError={loadError} />
            </div>
        </div>
    )
}
