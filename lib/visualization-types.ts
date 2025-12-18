export interface ChartData {
  labels: string[]
  datasets: Dataset[]
}

export interface Dataset {
  label: string
  data: number[]
  backgroundColor?: string | string[]
  borderColor?: string
  borderWidth?: number
  fill?: boolean
}

export interface NetworkNode {
  id: string
  label: string
  type: "phone" | "tower" | "location" | "person"
  value?: number
  x?: number
  y?: number
  color?: string
}

export interface NetworkEdge {
  source: string
  target: string
  label?: string
  value?: number
  color?: string
}

export interface NetworkGraphData {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}

export interface TimelineEvent {
  id: string
  timestamp: number
  type: string
  description: string
  location?: string
  participants?: string[]
}

export interface HeatmapData {
  lat: number
  lng: number
  intensity: number
}

export interface VisualizationConfig {
  type: "chart" | "table" | "network" | "map" | "timeline"
  title: string
  data: any
  options?: any
  refreshInterval?: number
}
