export type AnalysisType = "cdr" | "tower_dump" | "road_map" | "mutual_connection" | "geo_intelligence"

export type AnalysisStatus = "queued" | "processing" | "completed" | "failed" | "paused" | "cancelled"

export interface AnalysisJob {
  id: string
  userId: string
  fileId: string
  fileName: string
  analysisType: AnalysisType
  status: AnalysisStatus
  progress: number
  priority: number
  parameters?: Record<string, any>
  result?: any
  error?: string
  createdAt: number
  startedAt?: number
  completedAt?: number
  estimatedTime?: number
  processingTime?: number
}

export interface AnalysisWorkerStatus {
  workerId: string
  status: "idle" | "busy" | "error"
  currentJob?: string
  processedJobs: number
  startTime: number
  lastActivity: number
}

export interface AnalysisQueueStatus {
  totalJobs: number
  queuedJobs: number
  processingJobs: number
  completedJobs: number
  failedJobs: number
  activeWorkers: number
  averageProcessingTime: number
}

export interface AnalysisProgress {
  jobId: string
  status: AnalysisStatus
  progress: number
  currentStep: string
  message: string
  estimatedTimeRemaining?: number
}
