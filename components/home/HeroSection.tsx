import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import { getFeaturedVehicles } from '@/lib/featured-vehicles'
import { HeroShowcase } from './HeroShowcase'
import { StatsBar } from './StatsBar'

export async function HeroSection() {
  const vehicles = await getFeaturedVehicles()

  return (
    <>
      <section className="overflow-hidden bg-studio">
        <div className={`container mx-auto grid items-center gap-12 px-4 py-10 ${vehicles.length > 0 ? 'lg:max-w-[75rem] lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-[clamp(2rem,5vw,5rem)] lg:py-[clamp(1rem,calc(5svh_-_1.25rem),3rem)]' : 'lg:grid-cols-12 lg:gap-10 lg:py-9'}`}>
          <div className={vehicles.length > 0 ? undefined : 'lg:col-span-8'}>
            <p data-hero-credential className="mb-4 flex items-center gap-2">
              <span className="sr-only">Más de 60 años</span>
              <span aria-hidden="true" className="flex gap-0.5 font-mono text-2xl font-bold text-white">
                <span className="rounded bg-gradient-to-b from-gray-600 via-gray-900 to-gray-700 px-1.5 py-1">6</span>
                <span className="rounded bg-gradient-to-b from-gray-600 via-gray-900 to-gray-700 px-1.5 py-1">0</span>
                <span className="self-center pl-0.5 text-primary-700">+</span>
              </span>
              <span aria-hidden="true" className="text-xs font-bold uppercase tracking-widest text-gray-600">Años</span>
            </p>
            <h1 className="display text-4xl text-gray-900 sm:text-5xl xl:text-6xl">
              <span className="sr-only">Queirolo Autos: </span>
              Tu próximo auto, con la confianza de siempre
            </h1>
            <p className="mt-5 max-w-md text-lg text-gray-600">Compra o consigna tu auto en Lo Barnechea.</p>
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
            <div>
              <HeroShowcase vehicles={vehicles} />
            </div>
          )}
        </div>
      </section>
      <StatsBar />
    </>
  )
}
