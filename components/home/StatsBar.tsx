export interface Stat {
  value: string
  label: string
}

const stats: Stat[] = [
  { value: '60+', label: 'Años de experiencia' },
  { value: '+10.000', label: 'Vehículos vendidos' },
  { value: 'Lo Barnechea', label: 'Santiago, Chile' },
  { value: 'Financieras', label: 'Financiamiento' },
]

export function StatsBar({ items = stats }: { items?: Stat[] }) {
  return (
    <div className="bg-gray-900">
      <dl className={`container mx-auto grid grid-cols-2 gap-y-6 px-4 py-6 ${items.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'}`}>
        {items.map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-col-reverse border-l-4 border-primary-500 pl-3 sm:pl-4">
            <dt className="text-sm text-gray-400">{stat.label}</dt>
            <dd className="display text-lg text-white min-[360px]:text-xl sm:text-2xl">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
