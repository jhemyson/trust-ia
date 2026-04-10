import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string | number
  delta?: string
  deltaType?: 'up' | 'down' | 'neutral'
}

export default function MetricCard({ label, value, delta, deltaType = 'neutral' }: MetricCardProps) {
  const deltaColor = {
    up: 'text-[#D1F541]',
    down: 'text-red-400',
    neutral: 'text-[#888888]',
  }[deltaType]

  const DeltaIcon = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  }[deltaType]

  return (
    <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#D1F541] transition-colors">
      <p className="text-sm text-[#888888] mb-1">{label}</p>
      <p className="text-2xl font-bold text-[#FFFFFF]">{value}</p>
      {delta && (
        <div className={`flex items-center gap-1 mt-2 text-xs ${deltaColor}`}>
          <DeltaIcon size={14} />
          <span>{delta}</span>
        </div>
      )}
    </div>
  )
}
