export interface ChunkUploadState {
  fileId: string
  fileName: string
  fileSize: number
  fileType: string
  totalChunks: number
  uploadedChunks: number[]
  status: "pending" | "uploading" | "completed" | "failed" | "paused"
  uploadedBytes: number
  startTime: number
  lastUpdate: number
  error?: string
  url?: string
}

export interface UploadProgress {
  fileId: string
  fileName: string
  progress: number
  bytesUploaded: number
  totalBytes: number
  speed: number // bytes per second
  remainingTime: number // seconds
  status: "uploading" | "processing" | "completed" | "failed" | "paused"
  error?: string
}

export interface UploadSession {
  sessionId: string
  userId: string
  uploads: ChunkUploadState[]
  createdAt: number
  updatedAt: number
}
