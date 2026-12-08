import Image from 'next/image'
import Link from 'next/link'
import siteConfig from '@/config'

const reasons = [
  {
    title: 'Revisión Técnica Completa',
    description: 'Cada vehículo pasa por una inspección exhaustiva antes de estar disponible.',
  },
  {
    title: 'Financiamiento con Financieras',
    description: 'Te ayudamos a encontrar opciones de crédito adaptadas a tu situación.',
  },
  {
    title: 'Recibimos tu Auto',
    description: 'Evaluamos tu vehículo actual como parte de pago.',
  },
  {
    title: 'Trámites Online',
    description: 'Transferencia con clave única y procesos digitales sin complicaciones.',
  },
]

export function HeritageSection() {
  return (
    <section className="bg-gray-900 py-14 text-white lg:py-20">
      <div className="container mx-auto grid items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16">
        <figure>
          <div className="relative aspect-square overflow-hidden rounded-xl">
            <Image
              src="/images/history-2026.jpg"
              alt="Fotografía en blanco y negro de dos pilotos con casco dentro de un auto de carrera"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <figcaption className="mt-3 border-l-4 border-primary-500 pl-3 text-sm text-gray-400">
            Gran Premio Sopesur Ford · Santiago, diciembre de 1967
          </figcaption>
        </figure>

        <div>
          <h2 className="display text-3xl lg:text-5xl">¿Por qué elegir {siteConfig.company.fullName}?</h2>
          <p className="mt-4 text-lg text-gray-300">Más de 60 años en el rubro automotriz</p>
          <ul className="mt-8 divide-y divide-white/15 border-y border-white/15">
            {reasons.map((reason) => (
              <li key={reason.title} className="py-4">
                <h3 className="text-lg font-semibold">{reason.title}</h3>
                <p className="mt-1 text-gray-400">{reason.description}</p>
              </li>
            ))}
          </ul>
          <Link href="/nosotros" className="mt-8 inline-block font-semibold underline decoration-primary-500 decoration-2 underline-offset-4 hover:text-gray-300">
            Conoce nuestra historia
          </Link>
        </div>
      </div>
    </section>
  )
}
