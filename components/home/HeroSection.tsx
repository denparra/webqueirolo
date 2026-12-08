import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { getFeaturedVehicles } from '@/lib/featured-vehicles'
import siteConfig from '@/config'
import { HeroShowcase } from './HeroShowcase'
import { StatsBar } from './StatsBar'

export async function HeroSection() {
  const vehicles = await getFeaturedVehicles()

  return (
    <>
      <section className="overflow-hidden bg-studio">
        <div className="container mx-auto grid items-center gap-12 px-4 py-10 lg:grid-cols-12 lg:gap-10 lg:py-9">
          <div className={vehicles.length > 0 ? 'lg:col-span-5' : 'lg:col-span-8'}>
            <p data-hero-credential className="mb-4 flex items-center gap-3 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-600 min-[360px]:text-xs min-[360px]:tracking-[0.14em] sm:text-sm">
              <span aria-hidden="true" className="h-[3px] w-8 shrink-0 rounded-full bg-primary-500" />
              Más de 60 años · Lo Barnechea
            </p>
            <h1 className="display text-4xl text-gray-900 sm:text-5xl xl:text-6xl">
              <span className="sr-only">Queirolo Autos: </span>
              Tu próximo auto, con la confianza de siempre
            </h1>
            <p className="mt-5 max-w-md text-lg text-gray-600">{siteConfig.company.tagline}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/vehiculos" className="btn-action min-h-[52px] px-8 text-base">
                Ver vehículos
                <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href="/nosotros" className="font-semibold text-gray-900 underline decoration-primary-500 decoration-2 underline-offset-4 hover:text-primary-700">
                Conoce nuestra historia
              </Link>
            </div>
          </div>

          {vehicles.length > 0 && (
            <div className="lg:col-span-7">
              <HeroShowcase vehicles={vehicles} />
            </div>
          )}
        </div>
      </section>
      <StatsBar />
    </>
  )
}
