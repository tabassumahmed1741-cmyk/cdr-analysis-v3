// Shared types across the application

// CDR Record Types
export interface CDRRecord {
  bParty: string
  callDate: string
  callTime: string
  duration: number
  callType: "incoming" | "outgoing" | "missed" | "sms"
  imei?: string
  lac?: string
  cellId?: string
  location?: string
  latitude?: number
  longitude?: number
  operator?: string
  networkType?: string
}

export interface BPartyAnalysis {
  bParty: string
  totalCalls: number
  totalDuration: number
  firstCall: string
  lastCall: string
  callTypes: Record<string, number>
  averageDuration: number
}

export interface AnalysisResult {
  records: CDRRecord[]
  uniqueBParties: BPartyAnalysis[]
  top100: BPartyAnalysis[]
  summary: {
    totalCalls: number
    totalDuration: number
    uniqueNumbers: number
    dateRange: { start: string; end: string }
    lastBTS: string
    avgCallDuration: number
  }
}

// Upload Types
export interface UploadProgress {
  fileId: string
  fileName: string
  totalChunks: number
  uploadedChunks: number
  progress: number
  status: "pending" | "uploading" | "processing" | "completed" | "error"
  error?: string
}

export interface ChunkMetadata {
  chunkIndex: number
  chunkSize: number
  totalSize: number
  checksum: string
}

// Analysis Types
export interface AnalysisJob {
  id: string
  type: "cdr" | "tower_dump" | "road_map" | "mutual_connection"
  status: "pending" | "running" | "paused" | "completed" | "failed" | "cancelled"
  priority: "low" | "normal" | "high"
  progress: number
  fileId: string
  fileName: string
  createdAt: number
  startedAt?: number
  completedAt?: number
  estimatedCompletion?: number
  result?: Record<string, unknown>
  error?: string
}

// Geolocation Types
export interface CellTowerData {
  mcc: number
  mnc: number
  lac: number
  cid: number
  radioType: "gsm" | "cdma" | "umts" | "lte" | "nbiot" | "nr"
}

export interface LocationData extends CellTowerData {
  latitude: number | null
  longitude: number | null
  address: string
  accuracy: number
  timestamp?: number
}

// Report Types
export interface ReportSection {
  id: string
  title: string
  type: "summary" | "table" | "chart" | "map" | "text"
  data: unknown
  included: boolean
}

export interface ReportConfig {
  title: string
  format: "pdf" | "excel" | "csv" | "json"
  sections: ReportSection[]
  metadata: {
    createdBy: string
    createdAt: number
    caseId?: string
    caseNumber?: string
  }
}

// Case Management Types
export interface Case {
  id: string
  name: string
  caseNumber: string
  description: string
  status: "open" | "in_progress" | "closed" | "archived"
  priority: "high" | "medium" | "low"
  createdAt: number
  updatedAt: number
  createdBy: string
  assignee: string
  stationId: string
  files: string[]
  analyses: string[]
  tags: string[]
}

// Network Analysis Types
export interface NetworkNode {
  id: string
  label: string
  type: "primary" | "contact" | "unknown"
  callCount: number
  duration: number
  x?: number
  y?: number
}

export interface NetworkEdge {
  source: string
  target: string
  weight: number
  callType: string
}

export interface NetworkGraph {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
  metadata: {
    totalNodes: number
    totalEdges: number
    primaryNode: string
  }
}

// Data Table Types
export interface TableColumn {
  key: string
  label: string
  sortable: boolean
  filterable: boolean
  dataType: "string" | "number" | "date" | "boolean"
}

export interface TableData {
  columns: TableColumn[]
  rows: Record<string, unknown>[]
  totalRows: number
  page: number
  pageSize: number
}

// Chart Data Types
export interface ChartDataPoint {
  label: string
  value: number
  category?: string
  timestamp?: number
}

export interface ChartConfig {
  type: "line" | "bar" | "pie" | "area" | "scatter"
  title: string
  xAxisLabel?: string
  yAxisLabel?: string
  data: ChartDataPoint[]
}

// System Types
export interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  activeUsers: number
  activeAnalyses: number
  apiRequests: number
  timestamp: number
}

export interface SystemAlert {
  id: string
  level: "info" | "warning" | "error" | "critical"
  message: string
  details?: string
  timestamp: number
  acknowledged: boolean
}
