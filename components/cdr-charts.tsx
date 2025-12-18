"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface CDRRecord {
  bParty: string
  callDate: string
  callTime: string
  duration: number
  callType: string
  lac?: string
  cellId?: string
  location?: string
}

interface BPartyAnalysis {
  bParty: string
  totalCalls: number
  totalDuration: number
  firstCall: string
  lastCall: string
}

interface CDRChartsProps {
  records: CDRRecord[]
  top100: BPartyAnalysis[]
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"]

export default function CDRCharts({ records, top100 }: CDRChartsProps) {
  // Hourly call frequency
  const hourlyData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({ hour: `${i.toString().padStart(2, "0")}:00`, calls: 0 }))
    records.forEach((record) => {
      const hour = Number.parseInt(record.callTime?.split(":")[0] || "0", 10)
      if (hour >= 0 && hour < 24) hours[hour].calls++
    })
    return hours
  }, [records])

  // Daily call frequency
  const dailyData = useMemo(() => {
    const days: Record<string, number> = {}
    records.forEach((record) => {
      const date = record.callDate?.split(" ")[0] || record.callDate
      if (date) {
        days[date] = (days[date] || 0) + 1
      }
    })
    return Object.entries(days)
      .map(([date, calls]) => ({ date, calls }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30) // Last 30 days
  }, [records])

  // Top 10 for pie chart
  const top10Data = useMemo(() => {
    return top100.slice(0, 10).map((item) => ({
      name: item.bParty.slice(-4), // Last 4 digits
      fullNumber: item.bParty,
      value: item.totalCalls,
    }))
  }, [top100])

  // BTS Location distribution
  const btsData = useMemo(() => {
    const btsMap: Record<string, number> = {}
    records.forEach((record) => {
      if (record.lac && record.cellId) {
        const key = `${record.lac}-${record.cellId}`
        btsMap[key] = (btsMap[key] || 0) + 1
      }
    })
    return Object.entries(btsMap)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15)
  }, [records])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Hourly Call Frequency */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Hourly Call Frequency</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="hour" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" interval={2} />
              <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="calls" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Call Trend */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Daily Call Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="calls"
                stroke="var(--chart-2)"
                strokeWidth={2}
                dot={{ fill: "var(--chart-2)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top 10 B-Party Distribution */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">Top 10 B-Party Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={top10Data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                label={({ name }) => name}
              >
                {top10Data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
                formatter={(value, _, props) => [value, props.payload.fullNumber]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BTS Location Heatmap */}
      <div className="bg-card rounded-xl border border-border p-6">
        <h3 className="font-semibold text-card-foreground mb-4">BTS Location Distribution</h3>
        {btsData.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={btsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                <YAxis
                  dataKey="location"
                  type="category"
                  width={80}
                  tick={{ fontSize: 9 }}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" fill="var(--chart-4)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            No BTS location data available
          </div>
        )}
      </div>
    </div>
  )
}
