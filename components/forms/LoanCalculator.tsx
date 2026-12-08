'use client'

import { useState } from 'react'
import { calculateLoan } from '@/lib/calculations'
import { formatCurrency } from '@/lib/utils'
import siteConfig from '@/config'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'

interface LoanCalculatorProps {
    initialPrice?: number
    onRequestCredit?: () => void
}

export function LoanCalculator({ initialPrice = 25000000, onRequestCredit }: LoanCalculatorProps) {
    const [price, setPrice] = useState(initialPrice)
    const [downPaymentPercent, setDownPaymentPercent] = useState(20)
    const [term, setTerm] = useState(48)

    const { annualRatePercent, disclaimer } = siteConfig.loanSimulation
    const result = calculateLoan(price, downPaymentPercent, term, annualRatePercent)

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 lg:p-8">
            <h3 className="mb-6 text-2xl font-bold text-gray-900">
                Simula tu Cuota
            </h3>

            <div className="grid gap-8 md:grid-cols-2">
                {/* LEFT: Inputs */}
                <div className="space-y-6">
                    {/* Vehicle Price */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Precio del Vehículo
                        </label>
                        <Slider
                            value={[price]}
                            onValueChange={([value]) => setPrice(value)}
                            min={5000000}
                            max={50000000}
                            step={100000}
                            className="mb-2"
                        />
                        <Input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            className="text-right"
                        />
                    </div>

                    {/* Down Payment */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Pie (Inicial)
                        </label>
                        <div className="mb-2 flex items-center gap-4">
                            <Slider
                                value={[downPaymentPercent]}
                                onValueChange={([value]) => setDownPaymentPercent(value)}
                                min={10}
                                max={50}
                                step={5}
                                className="flex-1"
                            />
                            <span className="w-16 text-right text-lg font-semibold tabular-nums text-gray-900">
                                {downPaymentPercent}%
                            </span>
                        </div>
                        <Input
                            type="number"
                            value={result.downPayment}
                            readOnly
                            className="bg-gray-50 text-right"
                        />
                    </div>

                    {/* Term */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Plazo
                        </label>
                        <Slider
                            value={[term]}
                            onValueChange={([value]) => setTerm(value)}
                            min={12}
                            max={60}
                            step={6}
                            className="mb-2"
                        />
                        <div className="text-right text-lg font-semibold text-gray-900">
                            {term} meses
                        </div>
                    </div>

                    {/* Interest Rate (Read-only) */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Tasa de Interés (Referencial)
                        </label>
                        <Input type="text" value={`${annualRatePercent}% anual`} readOnly className="bg-gray-50" />
                    </div>
                </div>

                {/* RIGHT: Results */}
                <div className="space-y-5 rounded-lg bg-studio p-6">
                    {/* Financing Amount */}
                    <div>
                        <p className="mb-1 text-sm text-gray-600">Monto a Financiar</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(result.financingAmount)}
                        </p>
                    </div>

                    {/* Monthly Payment (Primary Result) */}
                    <div className="border-y border-gray-300 py-5">
                        <p className="mb-1 text-sm text-gray-600">Cuota mensual referencial</p>
                        <p className="display text-4xl tabular-nums text-primary-600 lg:text-5xl">
                            {formatCurrency(result.monthlyPayment)}
                        </p>
                    </div>

                    {/* Total to Pay */}
                    <div>
                        <p className="mb-1 text-sm text-gray-600">Total a Pagar</p>
                        <p className="text-xl font-semibold text-gray-900">
                            {formatCurrency(result.totalToPay)}
                        </p>
                    </div>

                    {/* Breakdown, folded by default */}
                    <details className="group text-sm">
                        <summary className="cursor-pointer list-none font-medium text-gray-900 underline underline-offset-4 [&::-webkit-details-marker]:hidden">
                            <span className="group-open:hidden">Ver detalle</span>
                            <span className="hidden group-open:inline">Ocultar detalle</span>
                        </summary>
                        <div className="mt-3 space-y-1">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Capital:</span>
                                <span className="font-medium">{formatCurrency(result.financingAmount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Intereses:</span>
                                <span className="font-medium">{formatCurrency(result.totalInterest)}</span>
                            </div>
                        </div>
                    </details>
                </div>
            </div>

            {/* CTA */}
            <div className="mt-8 text-center">
                <Button
                    variant="default"
                    size="lg"
                    className="w-full md:w-auto"
                    onClick={onRequestCredit}
                >
                    Solicitar Evaluación
                </Button>
                <p className="mt-4 text-xs text-gray-500">
                    {disclaimer} Sujeto a evaluación crediticia. CAE informado al momento de la solicitud.
                </p>
            </div>
        </div>
    )
}
