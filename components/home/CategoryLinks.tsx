import Image from 'next/image'
import Link from 'next/link'
import type { CategoryOption } from '@/lib/vehicleFiltering'

export type CategoryTile = CategoryOption & { image?: string }

export function CategoryLinks({ options }: { options: CategoryTile[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {options.map((option) => (
        <li key={option.slug} className="last:odd:col-span-2 md:last:odd:col-span-1">
          <Link
            href={`/vehiculos?category=${encodeURIComponent(option.slug)}`}
            className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-xl bg-gray-900 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 lg:h-56"
          >
            {option.image && (
              <Image
                src={option.image}
                alt=""
                fill
                className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-primary-500 transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
            <span className="display relative text-xl text-white lg:text-2xl">{option.label}</span>
            <span className="relative text-sm tabular-nums text-gray-200">
              {option.count} {option.count === 1 ? 'disponible' : 'disponibles'}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
