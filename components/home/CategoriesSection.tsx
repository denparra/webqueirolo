import { getVehicles } from '@/lib/vehicles'
import { describeSanityError } from '@/lib/sanityErrors'
import { getCategoryOptions, normalizeFilterValue } from '@/lib/vehicleFiltering'
import { CategoryLinks, type CategoryTile } from './CategoryLinks'

async function getCategoryTiles(): Promise<CategoryTile[]> {
  try {
    const vehicles = await getVehicles()
    return getCategoryOptions(vehicles).map((option) => ({
      ...option,
      image: vehicles.find((vehicle) => normalizeFilterValue(vehicle.category) === option.slug)?.image,
    }))
  } catch (error) {
    console.error('[CategoriesSection] Error cargando categorías:', describeSanityError(error))
    return []
  }
}

export async function CategoriesSection() {
  const tiles = await getCategoryTiles()

  if (tiles.length === 0) {
    return null
  }

  return (
    <section className="py-12 lg:py-16">
      <div className="container mx-auto px-4">
        <h2 className="display mb-6 text-3xl text-gray-900 lg:text-4xl">Explora por categoría</h2>
        <CategoryLinks options={tiles} />
      </div>
    </section>
  )
}
