import { HeroSection } from '@/components/home/HeroSection'
import { CategoriesSection } from '@/components/home/CategoriesSection'
import { FeaturedVehiclesSection } from '@/components/home/FeaturedVehiclesSection'
import { HeritageSection } from '@/components/home/HeritageSection'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import siteConfig from '@/config'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <HeroSection />
      <CategoriesSection />
      <FeaturedVehiclesSection />
      <HeritageSection />

      <section className="relative overflow-hidden bg-primary-action py-14 text-white lg:py-20">
        <div aria-hidden="true" className="slant absolute inset-y-0 -right-10 hidden w-80 bg-primary-500 md:block" />
        <div className="container relative mx-auto px-4">
          <h2 className="display max-w-2xl text-3xl lg:text-5xl">¿Listo para tu próximo auto?</h2>
          <p className="mt-4 max-w-xl text-lg text-red-50">
            Visítanos en Lo Barnechea o escríbenos. Te atendemos sin presiones y resolvemos todas tus dudas.
          </p>
          <p className="mt-2 text-sm text-red-100">Respuesta en minutos</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" variant="whatsapp" asChild>
              <a href={`https://wa.me/${siteConfig.contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
                Contactar por WhatsApp
              </a>
            </Button>
            <Link
              href="/contacto"
              className="inline-flex min-h-[44px] items-center justify-center rounded-md border-2 border-white px-8 font-semibold hover:bg-white hover:text-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-800"
            >
              Ver Ubicación
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
