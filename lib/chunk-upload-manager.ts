import { CONFIG } from "./config"
import type { ChunkUploadState, UploadProgress } from "./upload-types"

export class ChunkUploadManager {
  private uploads: Map<string, ChunkUploadState> = new Map()
  private abortControllers: Map<string, AbortController> = new Map()

  generateFileId(): string {
    return `file_${Date.now()}_${Math.random().toString(36).substring(7)}`
  }

  initializeUpload(file: File): ChunkUploadState {
    const fileId = this.generateFileId()
    const totalChunks = Math.ceil(file.size / CONFIG.CHUNK_SIZE)

    const uploadState: ChunkUploadState = {
      fileId,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      totalChunks,
      uploadedChunks: [],
      status: "pending",
      uploadedBytes: 0,
      startTime: Date.now(),
      lastUpdate: Date.now(),
    }

    this.uploads.set(fileId, uploadState)
    return uploadState
  }

  async uploadChunk(
    fileId: string,
    chunk: Blob,
    chunkIndex: number,
    onProgress?: (progress: UploadProgress) => void,
  ): Promise<void> {
    const uploadState = this.uploads.get(fileId)
    if (!uploadState) {
      throw new Error("Upload not initialized")
    }

    const abortController = new AbortController()
    this.abortControllers.set(`${fileId}_${chunkIndex}`, abortController)

    const formData = new FormData()
    formData.append("fileId", fileId)
    formData.append("chunkIndex", chunkIndex.toString())
    formData.append("totalChunks", uploadState.totalChunks.toString())
    formData.append("fileName", uploadState.fileName)
    formData.append("chunk", chunk)

    try {
      uploadState.status = "uploading"
      uploadState.lastUpdate = Date.now()

      const response = await fetch("/api/upload/chunk", {
        method: "POST",
        body: formData,
        signal: abortController.signal,
      })

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`)
      }

      const result = await response.json()

      // Update state
      uploadState.uploadedChunks.push(chunkIndex)
      uploadState.uploadedBytes += chunk.size
      uploadState.lastUpdate = Date.now()

      // Calculate progress
      const progress = this.calculateProgress(uploadState)
      onProgress?.(progress)

      // Check if upload is complete
      if (uploadState.uploadedChunks.length === uploadState.totalChunks) {
        uploadState.status = "completed"
        uploadState.url = result.url
      }

      this.uploads.set(fileId, uploadState)
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        uploadState.status = "paused"
      } else {
        uploadState.status = "failed"
        uploadState.error = error instanceof Error ? error.message : "Upload failed"
      }
      this.uploads.set(fileId, uploadState)
      throw error
    } finally {
      this.abortControllers.delete(`${fileId}_${chunkIndex}`)
    }
  }

  async uploadFile(file: File, onProgress?: (progress: UploadProgress) => void): Promise<ChunkUploadState> {
    const uploadState = this.initializeUpload(file)
    const { fileId } = uploadState

    try {
      // Upload chunks sequentially with retry logic
      for (let i = 0; i < uploadState.totalChunks; i++) {
        // Skip already uploaded chunks (for resume functionality)
        if (uploadState.uploadedChunks.includes(i)) {
          continue
        }

        const start = i * CONFIG.CHUNK_SIZE
        const end = Math.min(start + CONFIG.CHUNK_SIZE, file.size)
        const chunk = file.slice(start, end)

        let retries = 3
        while (retries > 0) {
          try {
            await this.uploadChunk(fileId, chunk, i, onProgress)
            break
          } catch (error) {
            retries--
            if (retries === 0) throw error
            // Wait before retry
            await new Promise((resolve) => setTimeout(resolve, 1000))
          }
        }
      }

      return this.uploads.get(fileId)!
    } catch (error) {
      const state = this.uploads.get(fileId)!
      state.status = "failed"
      state.error = error instanceof Error ? error.message : "Upload failed"
      this.uploads.set(fileId, state)
      throw error
    }
  }

  pauseUpload(fileId: string): void {
    const uploadState = this.uploads.get(fileId)
    if (uploadState) {
      // Abort all ongoing chunk uploads
      this.abortControllers.forEach((controller, key) => {
        if (key.startsWith(fileId)) {
          controller.abort()
        }
      })
      uploadState.status = "paused"
      this.uploads.set(fileId, uploadState)
    }
  }

  async resumeUpload(
    fileId: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void,
  ): Promise<ChunkUploadState> {
    const uploadState = this.uploads.get(fileId)
    if (!uploadState) {
      throw new Error("Upload not found")
    }

    uploadState.status = "uploading"
    this.uploads.set(fileId, uploadState)

    return this.uploadFile(file, onProgress)
  }

  cancelUpload(fileId: string): void {
    // Abort all ongoing chunk uploads
    this.abortControllers.forEach((controller, key) => {
      if (key.startsWith(fileId)) {
        controller.abort()
      }
    })
    this.uploads.delete(fileId)
  }

  getUploadState(fileId: string): ChunkUploadState | undefined {
    return this.uploads.get(fileId)
  }

  getAllUploads(): ChunkUploadState[] {
    return Array.from(this.uploads.values())
  }

  private calculateProgress(uploadState: ChunkUploadState): UploadProgress {
    const progress = (uploadState.uploadedBytes / uploadState.fileSize) * 100
    const elapsedTime = (Date.now() - uploadState.startTime) / 1000 // seconds
    const speed = uploadState.uploadedBytes / elapsedTime // bytes per second
    const remainingBytes = uploadState.fileSize - uploadState.uploadedBytes
    const remainingTime = speed > 0 ? remainingBytes / speed : 0

    return {
      fileId: uploadState.fileId,
      fileName: uploadState.fileName,
      progress,
      bytesUploaded: uploadState.uploadedBytes,
      totalBytes: uploadState.fileSize,
      speed,
      remainingTime,
      status:
        uploadState.status === "completed"
          ? "completed"
          : uploadState.status === "failed"
            ? "failed"
            : uploadState.status === "paused"
              ? "paused"
              : "uploading",
      error: uploadState.error,
    }
  }
}

// Singleton instance
export const uploadManager = new ChunkUploadManager()
