import type { HistoryPoint } from '../data/mockData'

export function HistoryChart({ history }: { history: HistoryPoint[] }) {
  const max = Math.max(...history.map((h) => h.score), 10)

  return (
    <div className="flex h-36 items-end gap-3 px-1">
      {history.map((point) => (
        <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-24 w-full items-end">
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-teal-500/40 to-teal-400 transition-all"
              style={{ height: `${(point.score / max) * 100}%` }}
              title={`${point.date}: ${point.score}`}
            />
          </div>
          <span className="text-[10px] text-slate-500">{point.date}</span>
        </div>
      ))}
    </div>
  )
}
