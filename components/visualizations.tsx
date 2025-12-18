"use client"

import type { CDRData } from "./dashboard"

interface VisualizationsProps {
  data: CDRData
}

export default function Visualizations({ data }: VisualizationsProps) {
  const maxHourly = Math.max(...data.frequencies.hourly.map((h) => h.count), 1)
  const maxDaily = Math.max(...data.frequencies.daily.map((d) => d.count), 1)
  const maxBTS = Math.max(...data.btsList.map((b) => b.count), 1)

  const getHourLabel = (hour: number) => {
    return `${String(hour).padStart(2, "0")}:00`
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Hourly Call Frequency */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Hourly Call Frequency</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {data.frequencies.hourly.map((h) => (
            <div key={h.hour} className="flex items-center gap-3">
              <span className="w-12 text-sm font-mono text-muted-foreground">{getHourLabel(h.hour)}</span>
              <div className="flex-1 bg-border rounded-full h-6 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-primary to-primary/70 h-full transition-all"
                  style={{ width: `${(h.count / maxHourly) * 100}%` }}
                />
              </div>
              <span className="w-12 text-right text-sm font-semibold text-foreground">{h.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Call Frequency */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Daily Call Frequency</h3>
        <div className="space-y-3">
          {data.frequencies.daily.map((d) => (
            <div key={d.day} className="flex items-center gap-3">
              <span className="w-16 text-sm font-mono text-muted-foreground">{d.day}</span>
              <div className="flex-1 bg-border rounded-full h-6 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-chart-1 to-chart-2 h-full transition-all"
                  style={{ width: `${(d.count / maxDaily) * 100}%` }}
                />
              </div>
              <span className="w-12 text-right text-sm font-semibold text-foreground">{d.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* BTS Location Heatmap */}
      <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">BTS Location Activity Heatmap</h3>
        <div className="space-y-3">
          {data.btsList.map((bts, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="flex-1 text-sm font-medium text-foreground truncate">{bts.location}</span>
              <div className="w-48 bg-border rounded-full h-8 overflow-hidden relative">
                <div
                  className="bg-gradient-to-r from-chart-3 to-primary h-full transition-all"
                  style={{ width: `${(bts.count / maxBTS) * 100}%` }}
                />
              </div>
              <span className="w-16 text-right text-sm font-bold text-primary">{bts.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Call Distribution Network */}
      <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Top B-Party Distribution</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.top100.slice(0, 8).map((bp) => {
            const totalTop100Calls = data.top100.reduce((sum, item) => sum + item.calls, 0)
            const percentage = ((bp.calls / totalTop100Calls) * 100).toFixed(1)
            return (
              <div key={bp.rank} className="bg-background border border-border rounded-lg p-4">
                <div className="text-center mb-3">
                  <div className="text-2xl font-bold text-primary">#{bp.rank}</div>
                  <div className="text-xs font-mono text-muted-foreground truncate">{bp.number}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-foreground">{bp.calls} calls</div>
                  <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                    <div className="bg-primary h-full" style={{ width: `${percentage}%` }} />
                  </div>
                  <div className="text-xs text-muted-foreground text-right">{percentage}%</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
