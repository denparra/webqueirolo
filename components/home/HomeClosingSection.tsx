import Link from 'next/link'
import { ArrowRightIcon } from '@heroicons/react/20/solid'
import { Button } from '@/components/ui/button'
import siteConfig from '@/config'

const { contact, businessHours } = siteConfig

/** Last block of the home page: one action plus the details needed to visit or call. */
export function HomeClosingSection() {
    return (
        <section className="border-t border-gray-200 bg-studio py-14 lg:py-20">
            <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
                <div>
                    <h2 className="display max-w-xl text-3xl text-gray-900 lg:text-5xl">¿Listo para tu próximo auto?</h2>
                    <p className="mt-4 max-w-lg text-lg text-gray-600">
                        Visítanos en Lo Barnechea o escríbenos. Te atendemos sin presiones y resolvemos todas tus dudas.
                    </p>
                    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Button size="lg" variant="whatsapp" asChild>
                            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
                                Contactar por WhatsApp
                            </a>
                        </Button>
                        <p className="text-sm text-gray-500">Respuesta en minutos</p>
                    </div>
                </div>

                <dl className="divide-y divide-gray-300 border-y border-gray-300">
                    <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
                        <dt className="text-sm text-gray-500">Dónde</dt>
                        <dd className="font-semibold text-gray-900">
                            {contact.address.displayAddress}
                            <Link
                                href="/contacto"
                                className="ml-3 inline-flex items-center gap-1 text-sm font-medium text-gray-600 underline underline-offset-4 hover:text-gray-900"
                            >
                                Ver ubicación
                                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </dd>
                    </div>
                    <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
                        <dt className="text-sm text-gray-500">Horario</dt>
                        <dd className="font-semibold text-gray-900">
                            {businessHours.weekdays}
                            <span className="block font-normal text-gray-600">{businessHours.saturday}</span>
                        </dd>
                    </div>
                    <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
                        <dt className="text-sm text-gray-500">Teléfono</dt>
                        <dd>
                            <a
                                href={`tel:${contact.whatsapp}`}
                                className="font-semibold tabular-nums text-gray-900 underline-offset-4 hover:underline"
                            >
                                {contact.whatsappDisplay}
                            </a>
                        </dd>
                    </div>
                </dl>
            </div>
        </section>
    )
}
