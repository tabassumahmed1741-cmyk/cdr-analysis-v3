"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Upload, X, Pause, Play, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { uploadManager } from "@/lib/chunk-upload-manager"
import type { UploadProgress } from "@/lib/upload-types"
import { CONFIG } from "@/lib/config"

interface ChunkUploadProps {
  onUploadComplete?: (fileId: string, fileName: string, url: string) => void
  maxConcurrent?: number
}

export default function ChunkUpload({ onUploadComplete, maxConcurrent = 5 }: ChunkUploadProps) {
  const [uploads, setUploads] = useState<UploadProgress[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const filesRef = useRef<Map<string, File>>(new Map())

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`
    return `${Math.round(seconds / 3600)}h`
  }

  const handleProgress = useCallback(
    (progress: UploadProgress) => {
      setUploads((prev) => {
        const index = prev.findIndex((u) => u.fileId === progress.fileId)
        if (index >= 0) {
          const updated = [...prev]
          updated[index] = progress
          return updated
        }
        return [...prev, progress]
      })

      // Check if completed
      if (progress.status === "completed" && onUploadComplete) {
        const uploadState = uploadManager.getUploadState(progress.fileId)
        if (uploadState?.url) {
          onUploadComplete(progress.fileId, progress.fileName, uploadState.url)
        }
      }
    },
    [onUploadComplete],
  )

  const handleFileUpload = async (files: FileList) => {
    const activeUploads = uploads.filter((u) => u.status === "uploading").length

    for (let i = 0; i < files.length && activeUploads + i < maxConcurrent; i++) {
      const file = files[i]

      // Validate file size
      if (file.size > CONFIG.MAX_FILE_SIZE) {
        alert(`File ${file.name} exceeds maximum size of ${formatBytes(CONFIG.MAX_FILE_SIZE)}`)
        continue
      }

      // Validate file format
      const extension = "." + file.name.split(".").pop()?.toLowerCase()
      if (!CONFIG.SUPPORTED_FORMATS.includes(extension as any)) {
        alert(`File ${file.name} has unsupported format. Supported: ${CONFIG.SUPPORTED_FORMATS.join(", ")}`)
        continue
      }

      const uploadState = uploadManager.initializeUpload(file)
      filesRef.current.set(uploadState.fileId, file)

      // Start upload
      uploadManager.uploadFile(file, handleProgress).catch((error) => {
        console.error("[v0] Upload error:", error)
      })
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files) {
      handleFileUpload(e.dataTransfer.files)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFileUpload(e.target.files)
    }
  }

  const handlePause = (fileId: string) => {
    uploadManager.pauseUpload(fileId)
    setUploads((prev) => prev.map((u) => (u.fileId === fileId ? { ...u, status: "paused" as const } : u)))
  }

  const handleResume = (fileId: string) => {
    const file = filesRef.current.get(fileId)
    if (file) {
      uploadManager.resumeUpload(fileId, file, handleProgress).catch((error) => {
        console.error("[v0] Resume error:", error)
      })
    }
  }

  const handleCancel = (fileId: string) => {
    uploadManager.cancelUpload(fileId)
    filesRef.current.delete(fileId)
    setUploads((prev) => prev.filter((u) => u.fileId !== fileId))
  }

  return (
    <div className="space-y-6">
      {/* Upload Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
          isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-border bg-card hover:border-primary/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={CONFIG.SUPPORTED_FORMATS.join(",")}
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-primary" />
          </div>

          <div>
            <p className="text-lg font-semibold text-foreground mb-2">
              {isDragging ? "Drop files here" : "Upload your data files"}
            </p>
            <p className="text-sm text-muted-foreground mb-1">Drag and drop or click to browse</p>
            <p className="text-xs text-muted-foreground">Supports up to {formatBytes(CONFIG.MAX_FILE_SIZE)} per file</p>
          </div>

          <Button onClick={() => fileInputRef.current?.click()} size="lg" className="font-medium">
            <Upload className="w-4 h-4 mr-2" />
            Select Files
          </Button>

          <div className="flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
            {CONFIG.SUPPORTED_FORMATS.map((format) => (
              <span key={format} className="px-2 py-1 bg-muted rounded">
                {format}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Upload Progress List */}
      {uploads.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Upload Progress</h3>
          {uploads.map((upload) => (
            <div key={upload.fileId} className="bg-card border border-border rounded-lg p-4 space-y-3">
              {/* File Info */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    {upload.status === "completed" ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : upload.status === "failed" ? (
                      <AlertCircle className="w-5 h-5 text-destructive" />
                    ) : upload.status === "paused" ? (
                      <Pause className="w-5 h-5 text-amber-500" />
                    ) : (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{upload.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(upload.bytesUploaded)} / {formatBytes(upload.totalBytes)}
                      {upload.status === "uploading" && upload.speed > 0 && (
                        <span className="ml-2">
                          {formatBytes(upload.speed)}/s • {formatTime(upload.remainingTime)} remaining
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {upload.status === "uploading" && (
                    <Button size="sm" variant="outline" onClick={() => handlePause(upload.fileId)}>
                      <Pause className="w-4 h-4" />
                    </Button>
                  )}
                  {upload.status === "paused" && (
                    <Button size="sm" variant="outline" onClick={() => handleResume(upload.fileId)}>
                      <Play className="w-4 h-4" />
                    </Button>
                  )}
                  {upload.status !== "completed" && (
                    <Button size="sm" variant="outline" onClick={() => handleCancel(upload.fileId)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {upload.status !== "completed" && (
                <div className="space-y-1">
                  <Progress value={upload.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-right">{Math.round(upload.progress)}%</p>
                </div>
              )}

              {/* Error Message */}
              {upload.error && (
                <div className="text-xs text-destructive bg-destructive/10 rounded p-2">{upload.error}</div>
              )}

              {/* Success Message */}
              {upload.status === "completed" && (
                <div className="text-xs text-green-600 bg-green-500/10 rounded p-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Upload completed successfully
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
