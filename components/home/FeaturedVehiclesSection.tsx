import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { getFeaturedVehicles } from '@/lib/featured-vehicles'
import { FeaturedVehicleCard } from './FeaturedVehicleCard'
import { FadeIn } from '@/components/animations/FadeIn'

export async function FeaturedVehiclesSection() {
  const vehicles = await getFeaturedVehicles()

  if (vehicles.length === 0) {
    return null
  }

  return (
    <section className="border-t border-gray-200 py-12 lg:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-3xl text-gray-900 lg:text-4xl">Autos destacados</h2>
          <Link href="/vehiculos" className="inline-flex items-center gap-2 font-semibold text-primary-700 hover:text-primary-800">
            Ver todo el inventario
            <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle, idx) => (
            <FadeIn delay={idx * 0.08} key={vehicle.id}>
              <FeaturedVehicleCard vehicle={vehicle} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
