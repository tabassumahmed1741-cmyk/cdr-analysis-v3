"use client"

import { useEffect, useRef, useState } from "react"
import { ZoomIn, ZoomOut, Maximize2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { NetworkGraphData } from "@/lib/visualization-types"

interface NetworkGraphProps {
  title: string
  dataUrl: string
  refreshInterval?: number
  height?: number
}

export default function NetworkGraph({ title, dataUrl, refreshInterval = 15000, height = 500 }: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [graphData, setGraphData] = useState<NetworkGraphData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    try {
      const response = await fetch(dataUrl)
      if (response.ok) {
        const data = await response.json()
        setGraphData(data)
        setLastUpdate(new Date())
      }
    } catch (error) {
      console.error("[v0] Failed to fetch network graph data:", error)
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

  useEffect(() => {
    if (!graphData || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = height

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Simple force-directed layout simulation
    const { nodes, edges } = graphData

    // Assign positions if not provided
    nodes.forEach((node, i) => {
      if (!node.x || !node.y) {
        const angle = (i / nodes.length) * 2 * Math.PI
        const radius = Math.min(canvas.width, canvas.height) / 3
        node.x = canvas.width / 2 + radius * Math.cos(angle)
        node.y = canvas.height / 2 + radius * Math.sin(angle)
      }
    })

    // Apply zoom
    ctx.save()
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.scale(zoom, zoom)
    ctx.translate(-canvas.width / 2, -canvas.height / 2)

    // Draw edges
    ctx.strokeStyle = "rgba(100, 100, 100, 0.3)"
    ctx.lineWidth = 1
    edges.forEach((edge) => {
      const source = nodes.find((n) => n.id === edge.source)
      const target = nodes.find((n) => n.id === edge.target)
      if (source && target && source.x && source.y && target.x && target.y) {
        ctx.beginPath()
        ctx.moveTo(source.x, source.y)
        ctx.lineTo(target.x, target.y)
        ctx.stroke()
      }
    })

    // Draw nodes
    nodes.forEach((node) => {
      if (!node.x || !node.y) return

      const nodeSize = (node.value || 5) * 2

      // Node circle
      ctx.fillStyle = node.color || "#3b82f6"
      ctx.beginPath()
      ctx.arc(node.x, node.y, nodeSize, 0, 2 * Math.PI)
      ctx.fill()

      // Node border
      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = 2
      ctx.stroke()

      // Node label
      ctx.fillStyle = "#000000"
      ctx.font = "12px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(node.label, node.x, node.y + nodeSize + 15)
    })

    ctx.restore()
  }, [graphData, zoom, height])

  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Updated: {lastUpdate.toLocaleTimeString()}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}>
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.min(2, z + 0.2))}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setZoom(1)}>
              <Maximize2 className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={fetchData} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {isLoading && !graphData ? (
        <div className="flex items-center justify-center" style={{ height }}>
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <canvas ref={canvasRef} className="w-full border border-border rounded-lg bg-muted/30" style={{ height }} />
      )}

      {graphData && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>{graphData.nodes.length} nodes</span>
          <span>{graphData.edges.length} connections</span>
          <span>Zoom: {Math.round(zoom * 100)}%</span>
        </div>
      )}
    </div>
  )
}
