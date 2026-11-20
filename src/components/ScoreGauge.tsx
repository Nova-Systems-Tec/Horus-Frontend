import { RISK_THRESHOLDS } from '../data/mockData'

const RISK_COLORS: Record<string, string> = {
  Crítico: '#dc2626',
  Alto: '#f87171',
  Medio: '#fbbf24',
  Bajo: '#34d399',
}

function riskColor(score: number) {
  const { label } = RISK_THRESHOLDS.find((t) => score >= t.min) ?? RISK_THRESHOLDS[RISK_THRESHOLDS.length - 1]
  return RISK_COLORS[label]
}

interface ScoreGaugeProps {
  score: number
  size?: number
  label?: string
}

export function ScoreGauge({ score, size = 104, label }: ScoreGaugeProps) {
  const color = riskColor(score)
  const deg = Math.max(0, Math.min(100, score)) * 3.6
  const thickness = size <= 90 ? 7 : 10
  const textSizeClass = size <= 90 ? 'text-xl' : 'text-3xl'

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(${color} ${deg}deg, #1e293b ${deg}deg)`,
        }}
      >
        <div
          className="absolute flex flex-col items-center justify-center rounded-full bg-[#0a0f1a]"
          style={{ width: size - thickness * 2, height: size - thickness * 2 }}
        >
          <span className={`${textSizeClass} font-semibold text-white`}>{score}</span>
          {label && <span className="text-[10px] uppercase tracking-wide text-slate-400">{label}</span>}
        </div>
      </div>
    </div>
  )
}
