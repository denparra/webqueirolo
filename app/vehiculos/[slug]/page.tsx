import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getVehicles, getVehicleBySlug } from '@/lib/vehicles'
import { formatCurrency, formatKilometers, getWhatsAppUrl } from '@/lib/utils'
import { getVehicleInquiryMessage } from '@/lib/vehicleWhatsApp'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LoanCalculator } from '@/components/forms/LoanCalculator'
import { VehicleDetailGallery } from '@/components/vehicles/VehicleDetailGallery'
import {
    CalendarIcon,
    CogIcon,
    TruckIcon,
    FireIcon,
    UserGroupIcon,
    PaintBrushIcon,
    CheckCircleIcon,
    TagIcon,
} from '@heroicons/react/24/outline'
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/solid'
import siteConfig from '@/config'
import { SchemaScript } from '@/components/shared/SchemaScript'
import { generateVehicleSchema, generateBreadcrumbSchema } from '@/lib/seo'
import { portableTextToPlainText } from '@/lib/richText'
import { RichTextRenderer } from '@/components/shared/RichTextRenderer'
import { VehicleStatusBadge } from '@/components/vehicles/VehicleStatusBadge'
import { ShareWhatsAppButton } from '@/components/vehicles/ShareWhatsAppButton'

export async function generateStaticParams() {
    const vehicles = await getVehicles()
    return vehicles.map((vehicle) => ({
        slug: vehicle.slug,
    }))
}

// Normaliza un texto para usarlo en un <meta>: colapsa saltos de línea/espacios
// y lo trunca a ~160 caracteres (lo que muestra Google) sin cortar palabras.
function toMetaDescription(text: string, max = 160): string {
    const clean = text.replace(/\s+/g, ' ').trim()
    if (clean.length <= max) return clean
    const cut = clean.slice(0, max - 1)
    const lastSpace = cut.lastIndexOf(' ')
    return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const vehicle = await getVehicleBySlug(params.slug)

    if (!vehicle) {
        return { title: 'Vehículo no encontrado' }
    }

    const titleBase = [vehicle.brand, vehicle.model, vehicle.version, vehicle.year]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    const title = `${titleBase} usado | ${siteConfig.company.fullName}`

    // Description: campo de Sanity si existe; si no, se autogenera desde specs.
    const autoDescription = [
        `${titleBase} en venta`,
        vehicle.km ? `${formatKilometers(vehicle.km)}` : null,
        vehicle.transmission || null,
        vehicle.fuelType || null,
    ]
        .filter(Boolean)
        .join(' · ') +
        `. Disponible en ${siteConfig.company.fullName}, ${siteConfig.contact.address.city}. ` +
        `Desde ${formatCurrency(vehicle.price)}.`
    const publicDescription = portableTextToPlainText(vehicle.description)
    const description = toMetaDescription(publicDescription.trim() || autoDescription)

    const url = `${siteConfig.url}/vehiculos/${vehicle.slug}`
    const ogImage = vehicle.images?.[0] || vehicle.image

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            type: 'website',
            url,
            title,
            description,
            siteName: siteConfig.company.fullName,
            images: ogImage
                ? [{ url: ogImage, width: 1200, height: 630, alt: titleBase }]
                : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ogImage ? [ogImage] : undefined,
        },
    }
}

export default async function VehicleDetailPage({ params }: { params: { slug: string } }) {
    const vehicle = await getVehicleBySlug(params.slug)

    if (!vehicle) {
        notFound()
    }

    const vehicleTitle = `${vehicle.brand} ${vehicle.model}${vehicle.version ? ` ${vehicle.version}` : ''} ${vehicle.year}`
    const vehicleUrl = `${siteConfig.url}/vehiculos/${vehicle.slug}`

    const whatsappMessage = getVehicleInquiryMessage(vehicle)
    const whatsappUrl = getWhatsAppUrl(siteConfig.contact.whatsapp, whatsappMessage)

    const visitMessage = `Hola, quiero agendar una visita para ver el ${vehicleTitle}: ${vehicleUrl}`
    const visitUrl = getWhatsAppUrl(siteConfig.contact.whatsapp, visitMessage)

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: 'Vehículos', url: `${siteConfig.url}/vehiculos` },
        { name: `${vehicle.brand} ${vehicle.model}`, url: `${siteConfig.url}/vehiculos/${vehicle.slug}` },
    ])

    return (
        <div className="min-h-screen bg-studio py-8">
            {/* JSON-LD: datos estructurados del vehículo + breadcrumb */}
            <SchemaScript schema={generateVehicleSchema(vehicle)} />
            <SchemaScript schema={breadcrumbSchema} />

            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <nav className="mb-6 text-sm text-gray-600">
                    <a href="/vehiculos" className="hover:text-primary-600">
                        Vehículos
                    </a>
                    <span className="mx-2">/</span>
                    <span className="text-gray-900">
                        {vehicle.brand} {vehicle.model}
                    </span>
                </nav>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:grid-rows-[min-content_auto_1fr] lg:gap-x-8">
                    {/* Modelo y precio: primero en móvil, columna derecha en escritorio */}
                    <section className="rounded-xl border border-gray-200 border-t-4 border-t-gray-900 bg-white p-6 lg:col-start-3 lg:row-start-1">
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-semibold uppercase text-gray-600">{vehicle.brand}</p>
                            <VehicleStatusBadge status={vehicle.status} showAvailable />
                        </div>
                        <h1 className="display mt-1 text-3xl text-gray-900 lg:text-4xl">{vehicle.model}</h1>
                        <p className="mt-2 text-gray-600">
                            {[vehicle.version, vehicle.year].filter(Boolean).join(' · ')}
                        </p>

                        <p className="display mt-5 text-4xl tabular-nums text-primary-700">
                            {formatCurrency(vehicle.price)}
                        </p>
                        <p className="mt-1 text-sm text-gray-600">
                            o desde aprox. {formatCurrency(vehicle.monthlyPayment)}/mes
                        </p>
                        <p className="text-xs text-gray-500">{siteConfig.loanSimulation.disclaimerShort}</p>

                        {/* Quick Specs — solo muestra los campos con datos reales */}
                        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-200 pt-4 tabular-nums">
                            <div>
                                <dt className="text-xs text-gray-600">Año</dt>
                                <dd className="font-semibold text-gray-900">{vehicle.year}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-gray-600">Kilometraje</dt>
                                <dd className="font-semibold text-gray-900">{formatKilometers(vehicle.km)}</dd>
                            </div>
                            {vehicle.transmission && (
                                <div>
                                    <dt className="text-xs text-gray-600">Transmisión</dt>
                                    <dd className="font-semibold text-gray-900">{vehicle.transmission}</dd>
                                </div>
                            )}
                            {vehicle.fuelType && (
                                <div>
                                    <dt className="text-xs text-gray-600">Combustible</dt>
                                    <dd className="font-semibold text-gray-900">{vehicle.fuelType}</dd>
                                </div>
                            )}
                        </dl>
                    </section>

                    <div className="min-w-0 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
                        <VehicleDetailGallery vehicle={vehicle} />
                    </div>

                    <div className="lg:col-start-3 lg:row-span-2 lg:row-start-2">
                        <div className="space-y-6 lg:sticky lg:top-24">
                            {/* Contact Card */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="display text-xl">¿Te interesa este vehículo?</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Button variant="whatsapp" size="lg" className="w-full" asChild>
                                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                            <ChatBubbleLeftRightIcon className="mr-2 h-5 w-5" />
                                            Consultar por WhatsApp
                                        </a>
                                    </Button>
                                    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium text-gray-700">
                                        <li>
                                            <a href={visitUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-gray-900">
                                                Agendar visita
                                            </a>
                                        </li>
                                        <li>
                                            <a href="/servicios#financiamiento" className="underline underline-offset-4 hover:text-gray-900">
                                                Consultar financiamiento
                                            </a>
                                        </li>
                                        <li>
                                            <ShareWhatsAppButton
                                                vehicleName={vehicleTitle}
                                                vehicleUrl={vehicleUrl}
                                                variant="link"
                                                label="Compartir"
                                                className="h-auto p-0 text-sm font-medium text-gray-700 underline hover:text-gray-900 [&_svg]:mr-1 [&_svg]:h-4 [&_svg]:w-4"
                                            />
                                        </li>
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Mini Calculator */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="display text-lg">Simula tu Cuota</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="mb-4 text-sm text-gray-600">
                                        Calcula una cuota mensual aproximada
                                        <span className="mt-1 block text-xs text-gray-500">
                                            {siteConfig.loanSimulation.disclaimerShort}
                                        </span>
                                    </p>
                                    <Button variant="quiet" className="w-full" asChild>
                                        <a href="#calculadora">Ver Calculadora Completa</a>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    <div className="min-w-0 lg:col-span-2 lg:col-start-1 lg:row-start-3">
                        {portableTextToPlainText(vehicle.description).trim() && (
                            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
                                <h2 className="display mb-4 text-xl text-gray-900">Descripción</h2>
                                <RichTextRenderer value={vehicle.description} />
                            </section>
                        )}

                        {/* Tabs: Specs & Features */}
                        <Tabs defaultValue="specs" className="rounded-xl border border-gray-200 bg-white">
                            <TabsList className="w-full justify-start rounded-t-lg border-b">
                                <TabsTrigger value="specs">Especificaciones</TabsTrigger>
                                <TabsTrigger value="features">Características</TabsTrigger>
                            </TabsList>

                            <TabsContent value="specs" className="p-6">
                                <div className="grid gap-4 md:grid-cols-2">
                                    {/* Año */}
                                    <div className="flex items-center gap-3">
                                        <CalendarIcon className="h-6 w-6 text-primary-600" />
                                        <div>
                                            <p className="text-sm text-gray-600">Año</p>
                                            <p className="font-semibold text-gray-900">{vehicle.year}</p>
                                        </div>
                                    </div>
                                    {/* Kilometraje */}
                                    <div className="flex items-center gap-3">
                                        <TruckIcon className="h-6 w-6 text-primary-600" />
                                        <div>
                                            <p className="text-sm text-gray-600">Kilometraje</p>
                                            <p className="font-semibold text-gray-900">{formatKilometers(vehicle.km)}</p>
                                        </div>
                                    </div>
                                    {/* Transmisión */}
                                    {vehicle.transmission && (
                                        <div className="flex items-center gap-3">
                                            <CogIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Transmisión</p>
                                                <p className="font-semibold text-gray-900">{vehicle.transmission}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Combustible */}
                                    {vehicle.fuelType && (
                                        <div className="flex items-center gap-3">
                                            <FireIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Combustible</p>
                                                <p className="font-semibold text-gray-900">{vehicle.fuelType}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Tracción */}
                                    <div className="flex items-center gap-3">
                                        <TruckIcon className="h-6 w-6 text-primary-600" />
                                        <div>
                                            <p className="text-sm text-gray-600">Tracción</p>
                                            <p className="font-semibold text-gray-900">{vehicle.specs.drivetrain}</p>
                                        </div>
                                    </div>
                                    {/* Asientos */}
                                    <div className="flex items-center gap-3">
                                        <UserGroupIcon className="h-6 w-6 text-primary-600" />
                                        <div>
                                            <p className="text-sm text-gray-600">Asientos</p>
                                            <p className="font-semibold text-gray-900">{vehicle.specs.seating}</p>
                                        </div>
                                    </div>
                                    {/* Puertas */}
                                    {vehicle.specs.doors > 0 && (
                                        <div className="flex items-center gap-3">
                                            <TagIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Puertas</p>
                                                <p className="font-semibold text-gray-900">{vehicle.specs.doors}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Color */}
                                    {vehicle.specs.color && (
                                        <div className="flex items-center gap-3">
                                            <PaintBrushIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Color</p>
                                                <p className="font-semibold text-gray-900">{vehicle.specs.color}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Carrocería */}
                                    {vehicle.specs.bodyType && (
                                        <div className="flex items-center gap-3">
                                            <TagIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Carrocería</p>
                                                <p className="font-semibold text-gray-900">{vehicle.specs.bodyType}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Categoría */}
                                    {vehicle.category && (
                                        <div className="flex items-center gap-3">
                                            <TagIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Categoría</p>
                                                <p className="font-semibold text-gray-900">{vehicle.category}</p>
                                            </div>
                                        </div>
                                    )}
                                    {/* Motor — solo si está disponible */}
                                    {vehicle.specs.engine && (
                                        <div className="flex items-center gap-3">
                                            <CogIcon className="h-6 w-6 text-primary-600" />
                                            <div>
                                                <p className="text-sm text-gray-600">Motor</p>
                                                <p className="font-semibold text-gray-900">{vehicle.specs.engine}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="features" className="p-6">
                                <div className="grid gap-3 md:grid-cols-2">
                                    {vehicle.features && vehicle.features.length > 0 ? (
                                        vehicle.features.map((feature, idx) => (
                                            <div key={idx} className="flex items-center gap-2">
                                                <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                                <span className="text-gray-900">{feature}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500">Este vehículo no tiene características adicionales registradas.</p>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>

                {/* Loan Calculator Section */}
                <div id="calculadora" className="mt-12">
                    <LoanCalculator initialPrice={vehicle.price} />
                </div>
            </div>
        </div>
    )
}
