import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LoanCalculator } from '@/components/forms/LoanCalculator'
import { FinancingForm } from '@/components/forms/FinancingForm'
import { ConsignmentForm } from '@/components/forms/ConsignmentForm'
import { ContactForm } from '@/components/forms/ContactForm'
import Image from 'next/image'
import siteConfig from '@/config'
import { Metadata } from 'next'
import { PageHeader } from '@/components/shared/PageHeader'
import { SchemaScript } from '@/components/shared/SchemaScript'
import { generateFAQSchema } from '@/lib/seo'

export const metadata: Metadata = {
    title: 'Servicios - Financiamiento y Consignación',
    description: 'Financiamiento con financieras, consignación de vehículos y recepción en parte de pago. Conoce todos nuestros servicios.',
}

// Preguntas frecuentes (basadas en el contenido de la página) para el rich result de FAQ.
const serviciosFaqs = [
    {
        question: '¿Cuánto demora la evaluación del financiamiento?',
        answer: 'La evaluación se responde en aproximadamente 24 a 48 horas. Completas el formulario con tus datos, evaluamos tu perfil con nuestras financieras y te contactamos con las opciones disponibles.',
    },
    {
        question: '¿En cuántas cuotas puedo financiar mi auto?',
        answer: 'Los plazos van de 12 a 60 meses, con pie desde el 20%. El financiamiento está sujeto a evaluación crediticia; las tasas y condiciones dependen del perfil del cliente y de la financiera seleccionada.',
    },
    {
        question: '¿Qué requisitos tiene la consignación de un vehículo?',
        answer: 'El vehículo debe estar sin prendas ni gravámenes y con la documentación al día. Hacemos una evaluación previa del vehículo. Tu auto sigue siendo tuyo hasta que se venda y nos encargamos de todo el proceso de venta.',
    },
    {
        question: '¿Reciben autos en parte de pago?',
        answer: 'Sí. Evaluamos tu vehículo actual y te entregamos un valor justo. Si tiene deuda, la descontamos del valor y realizamos todos los trámites de transferencia; el saldo restante se aplica a tu nuevo auto.',
    },
    {
        question: '¿Dónde están ubicados y cómo los contacto?',
        answer: `Estamos en ${siteConfig.contact.address.fullAddress}. Puedes escribirnos por WhatsApp al ${siteConfig.contact.whatsappDisplay} para coordinar una evaluación o resolver tus dudas.`,
    },
]

interface Feature {
    title: string
    text: string
}

function ServiceIntro({ title, text }: Feature) {
    return (
        <div>
            <h2 className="display text-2xl text-gray-900 lg:text-3xl">{title}</h2>
            <p className="mt-3 max-w-2xl text-gray-600">{text}</p>
        </div>
    )
}

function ServiceFeatures({ items }: { items: Feature[] }) {
    return (
        <dl className="grid gap-x-8 sm:grid-cols-2">
            {items.map((item) => (
                <div key={item.title} className="border-t border-gray-200 py-4">
                    <dt className="font-semibold text-gray-900">{item.title}</dt>
                    <dd className="mt-1 text-sm text-gray-600">{item.text}</dd>
                </div>
            ))}
        </dl>
    )
}

function ServiceSteps({ title, steps }: { title: string; steps: string[] }) {
    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <ol className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
                {steps.map((step, index) => (
                    <li key={step} className="flex items-baseline gap-4 py-3">
                        <span className="display w-6 shrink-0 text-lg tabular-nums text-gray-400">{index + 1}</span>
                        <span className="text-gray-800">{step}</span>
                    </li>
                ))}
            </ol>
        </div>
    )
}

export default function ServiciosPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* JSON-LD: preguntas frecuentes (rich result) */}
            <SchemaScript schema={generateFAQSchema(serviciosFaqs)} />

            <PageHeader title="Servicios" description="Conoce cómo podemos ayudarte" />

            <div className="container mx-auto px-4 py-12">
                <Tabs defaultValue="financiamiento" className="mx-auto max-w-6xl">
                    <TabsList className="grid w-full grid-cols-1 md:grid-cols-3">
                        <TabsTrigger value="financiamiento">Financiamiento</TabsTrigger>
                        <TabsTrigger value="consignacion">Consignación</TabsTrigger>
                        <TabsTrigger value="parte-de-pago">Parte de Pago</TabsTrigger>
                    </TabsList>

                    {/* Financiamiento Tab */}
                    <TabsContent value="financiamiento" className="mt-8 space-y-8">
                        <div className="space-y-8 rounded-xl border border-gray-200 bg-white p-6 lg:p-10">
                            <ServiceIntro
                                title="Financiamiento con Financieras"
                                text="Te ayudamos a encontrar la mejor opción de crédito para tu próximo auto."
                            />
                            <ServiceFeatures
                                items={[
                                    { title: 'Evaluación Rápida', text: 'Respuesta en 24 a 48 horas aproximadamente' },
                                    { title: 'Plazos de 12 a 60 Meses', text: 'Elige el plazo que mejor se adapte a ti' },
                                    { title: 'Pie desde 20%', text: 'Flexibilidad en el monto inicial' },
                                    { title: 'Casos Especiales', text: 'Evaluamos cada situación de forma particular' },
                                ]}
                            />
                            <ServiceSteps
                                title="Pasos"
                                steps={[
                                    'Completa el formulario con tus datos',
                                    'Evaluamos tu perfil con nuestras financieras',
                                    'Te contactamos con las opciones disponibles',
                                    'Elige la mejor y retira tu vehículo',
                                ]}
                            />
                            <p className="text-sm text-gray-600">
                                El financiamiento está sujeto a evaluación crediticia. Los plazos, tasas y condiciones dependen del perfil del cliente y de la financiera seleccionada.
                            </p>
                        </div>

                        {/* Calculator */}
                        <div id="financiamiento">
                            <LoanCalculator />
                        </div>

                        {/* Form */}
                        <FinancingForm />
                    </TabsContent>

                    {/* Consignación Tab */}
                    <TabsContent value="consignacion" id="consignacion" className="mt-8 space-y-8">
                        <div className="space-y-8 rounded-xl border border-gray-200 bg-white p-6 lg:p-10">
                            <ServiceIntro
                                title="Consignación de Vehículos"
                                text="Vendemos tu auto por ti, sin que tengas que preocuparte por nada."
                            />
                            <ServiceFeatures
                                items={[
                                    { title: 'Sin Prendas', text: 'Solo recibimos vehículos sin gravámenes' },
                                    { title: 'Retiro Cuando Desees', text: 'Tu auto es tuyo hasta que se venda' },
                                    { title: 'Evaluación Personalizada', text: 'Cada caso se analiza individualmente' },
                                    { title: 'Gestión Completa', text: 'Nos encargamos de todo el proceso de venta' },
                                ]}
                            />
                            <ServiceSteps
                                title="Requisitos"
                                steps={[
                                    'Vehículo sin prendas ni gravámenes',
                                    'Documentación al día',
                                    'Evaluación previa del vehículo',
                                ]}
                            />
                        </div>

                        <div className="relative aspect-[16/5] w-full overflow-hidden rounded-xl bg-gray-900">
                            <Image
                                src="/images/consignacion/banner.jpg"
                                alt="Consignación Queirolo Autos"
                                fill
                                className="object-cover"
                            />
                        </div>

                        <ConsignmentForm />
                    </TabsContent>

                    {/* Parte de Pago Tab */}
                    <TabsContent value="parte-de-pago" id="parte-de-pago" className="mt-8">
                        <div className="grid gap-8 md:grid-cols-2">
                            <ContactForm />

                            <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 lg:p-8">
                                <ServiceIntro
                                    title="Recibimos tu Auto en Parte de Pago"
                                    text="¿Tienes un auto que quieres dar en parte de pago? Lo evaluamos y te entregamos un valor justo."
                                />
                                <ServiceSteps
                                    title="Proceso"
                                    steps={[
                                        'Traes tu vehículo para evaluación',
                                        'Descontamos cualquier deuda pendiente',
                                        'El saldo restante se aplica a tu nuevo auto',
                                    ]}
                                />
                                <p className="text-sm text-gray-600">
                                    Si tu auto tiene deuda, la descontamos del valor y realizamos todos los trámites de transferencia.
                                </p>
                                <a
                                    href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#20BA5A]"
                                >
                                    Consultar Evaluación
                                </a>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
