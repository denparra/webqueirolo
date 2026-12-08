import { Metadata } from 'next'
import { ContactForm } from '@/components/forms/ContactForm'
import { PageHeader } from '@/components/shared/PageHeader'
import { SlideUp } from '@/components/animations/SlideUp'
import { MapPinIcon, PhoneIcon, EnvelopeIcon, ClockIcon } from '@heroicons/react/24/outline'
import LazyContactMap from '@/components/maps/LazyContactMap'
import siteConfig from '@/config'

export const metadata: Metadata = {
    title: 'Contacto en Lo Barnechea',
    description: 'Estamos en Lo Barnechea, Santiago. Atención personalizada de lunes a viernes. Escríbenos por WhatsApp.',
}

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-white">
            <PageHeader title="Contáctanos" description="Estamos aquí para ayudarte a encontrar tu próximo auto" />

            <section className="py-14 lg:py-20">
                <div className="container mx-auto px-4">
                    <div className="grid gap-12 lg:grid-cols-2">
                        {/* Contact details and map */}
                        <SlideUp className="space-y-8">
                            <div>
                                <h2 className="display text-3xl text-gray-900">Información de Contacto</h2>
                                <dl className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
                                    <div className="flex gap-4 py-5">
                                        <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                                        <div>
                                            <dt className="font-semibold text-gray-900">Visítanos</dt>
                                            <dd className="mt-1 text-gray-600">{siteConfig.contact.address.displayAddress}</dd>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 py-5">
                                        <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                                        <div>
                                            <dt className="font-semibold text-gray-900">Llámanos</dt>
                                            <dd className="mt-1 space-y-1">
                                                <a href={`tel:${siteConfig.contact.phone2.replace(/\D/g, '')}`} className="block tabular-nums text-gray-600 hover:text-gray-900 hover:underline">
                                                    {siteConfig.contact.phone2}
                                                </a>
                                                <a href={`tel:${siteConfig.contact.phone1.replace(/\D/g, '')}`} className="block tabular-nums text-gray-600 hover:text-gray-900 hover:underline">
                                                    {siteConfig.contact.phone1}
                                                </a>
                                                <span className="block text-sm text-gray-500">Atención telefónica en horario laboral</span>
                                            </dd>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 py-5">
                                        <EnvelopeIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                                        <div>
                                            <dt className="font-semibold text-gray-900">Escríbenos</dt>
                                            <dd className="mt-1">
                                                <a href={`mailto:${siteConfig.contact.email}`} className="text-gray-600 hover:text-gray-900 hover:underline">
                                                    {siteConfig.contact.email}
                                                </a>
                                            </dd>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 py-5">
                                        <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                                        <div>
                                            <dt className="font-semibold text-gray-900">Horarios</dt>
                                            <dd className="mt-1 text-gray-600">
                                                {siteConfig.businessHours.weekdaysDetailed}
                                                <span className="block">{siteConfig.businessHours.saturdayDetailed}</span>
                                                <span className="mt-1 block text-sm text-gray-500">Domingo y Feriados: {siteConfig.businessHours.sunday}</span>
                                            </dd>
                                        </div>
                                    </div>
                                </dl>
                            </div>

                            <div className="h-72 overflow-hidden rounded-xl border border-gray-200">
                                <LazyContactMap />
                            </div>
                        </SlideUp>

                        {/* Contact form */}
                        <SlideUp delay={0.2}>
                            <div className="lg:sticky lg:top-24">
                                <ContactForm />
                            </div>
                        </SlideUp>
                    </div>
                </div>
            </section>
        </div>
    )
}
