import { getVehicles } from '@/lib/vehicles'
import { describeSanityError } from '@/lib/sanityErrors'
import Link from 'next/link'
import { getCategoryOptions, getPaymentOptions, normalizeFilterValue, type PaymentOption } from '@/lib/vehicleFiltering'
import { formatCurrency } from '@/lib/utils'
import { CategoryLinks, type CategoryTile } from './CategoryLinks'

async function getBrowseOptions(): Promise<{ tiles: CategoryTile[]; payments: PaymentOption[] }> {
  try {
    const vehicles = await getVehicles()
    const tiles = getCategoryOptions(vehicles).map((option) => ({
      ...option,
      image: vehicles.find((vehicle) => normalizeFilterValue(vehicle.category) === option.slug)?.image,
    }))
    return { tiles, payments: getPaymentOptions(vehicles) }
  } catch (error) {
    console.error('[CategoriesSection] Error cargando categorías:', describeSanityError(error))
    return { tiles: [], payments: [] }
  }
}

export async function CategoriesSection() {
  const { tiles, payments } = await getBrowseOptions()

  if (tiles.length === 0) {
    return null
  }

  return (
    <section className="py-12 lg:py-16">
      <div className="container mx-auto px-4">
        <h2 className="display mb-6 text-3xl text-gray-900 lg:text-4xl">Explora por categoría</h2>
        <CategoryLinks options={tiles} />
        {payments.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center">
            <p className="font-semibold text-gray-900">O busca por cuota mensual:</p>
            <ul className="flex flex-wrap gap-2">
              {payments.map((option) => (
                <li key={option.value}>
                  <Link
                    href={`/vehiculos?cuotaMax=${option.value}`}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-gray-300 bg-white px-4 text-sm tabular-nums text-gray-800 transition-colors hover:border-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                  >
                    Hasta {formatCurrency(option.value)}/mes
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
