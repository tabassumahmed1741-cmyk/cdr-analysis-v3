"use client"

import { useEffect, useState, useRef } from "react"
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import type { ChartData } from "@/lib/visualization-types"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

interface RealTimeChartProps {
  type: "line" | "bar" | "pie" | "doughnut"
  title: string
  dataUrl: string
  refreshInterval?: number
  height?: number
}

export default function RealTimeChart({
  type,
  title,
  dataUrl,
  refreshInterval = 5000,
  height = 300,
}: RealTimeChartProps) {
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    try {
      const response = await fetch(dataUrl)
      if (response.ok) {
        const data = await response.json()
        setChartData(data)
        setLastUpdate(new Date())
      }
    } catch (error) {
      console.error("[v0] Failed to fetch chart data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    if (refreshInterval > 0) {
      intervalRef.current = setInterval(fetchData, refreshInterval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [dataUrl, refreshInterval])

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: false,
      },
    },
    scales:
      type === "line" || type === "bar"
        ? {
            y: {
              beginAtZero: true,
            },
          }
        : undefined,
  }

  const renderChart = () => {
    if (!chartData) return null

    switch (type) {
      case "line":
        return <Line data={chartData} options={chartOptions} />
      case "bar":
        return <Bar data={chartData} options={chartOptions} />
      case "pie":
        return <Pie data={chartData} options={chartOptions} />
      case "doughnut":
        return <Doughnut data={chartData} options={chartOptions} />
      default:
        return null
    }
  }

  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Updated: {lastUpdate.toLocaleTimeString()}</span>
          <Button size="sm" variant="outline" onClick={fetchData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {isLoading && !chartData ? (
        <div className="flex items-center justify-center" style={{ height }}>
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div style={{ height }}>{renderChart()}</div>
      )}
    </div>
  )
}
