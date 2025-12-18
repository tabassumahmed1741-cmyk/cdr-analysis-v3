"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { persistenceService } from "@/lib/persistence-service"
import type { FileMetadata } from "@/lib/persistence-service"
import { X, Upload, Check, AlertCircle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PersistentUploadProps {
  sessionId: string
  onFilesUploaded?: (files: FileMetadata[]) => void
  onReset?: () => void
}

export default function PersistentUpload({ sessionId, onFilesUploaded, onReset }: PersistentUploadProps) {
  const [uploadState, setUploadState] = useState<{
    files: FileMetadata[]
    isUploading: boolean
    progress: number
    error?: string
  }>({
    files: [],
    isUploading: false,
    progress: 0,
  })
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load saved state on mount
  useEffect(() => {
    const savedState = persistenceService.loadSessionState(sessionId)
    if (savedState && savedState.uploadedFiles) {
      setUploadState((prev) => ({
        ...prev,
        files: savedState.uploadedFiles,
      }))
      onFilesUploaded?.(savedState.uploadedFiles)
    }
  }, [sessionId])

  // Auto-save on state change (debounced)
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (uploadState.files.length > 0) {
        persistenceService.saveSessionState(sessionId, {
          sessionId,
          userId: sessionId, // In real app, get from auth
          uploadedFiles: uploadState.files,
          fileMappings: {},
          analysisConfig: {},
          progressData: {},
          partialResults: {},
          currentStep: "upload",
          lastSaved: Date.now(),
        })
      }
    }, 1000)

    return () => clearTimeout(saveTimeout)
  }, [uploadState.files, sessionId])

  const handleFileUpload = async (files: FileList) => {
    setUploadState((prev) => ({ ...prev, isUploading: true, error: undefined }))

    try {
      const newFiles: FileMetadata[] = []

      for (let i = 0; i < files.length; i++) {
        const file = files[i]

        // Validate file type
        if (!file.name.endsWith(".xls") && !file.name.endsWith(".xlsx") && !file.name.endsWith(".rtf")) {
          throw new Error("Please upload Excel (.xls, .xlsx) or RTF files only")
        }

        const fileMetadata: FileMetadata = {
          fileId: `file_${Date.now()}_${i}`,
          originalName: file.name,
          fileType: file.type || "application/octet-stream",
          fileSize: file.size,
          uploadedAt: Date.now(),
          isPersisted: false,
        }

        newFiles.push(fileMetadata)

        // Simulate upload progress
        setUploadState((prev) => ({
          ...prev,
          progress: Math.round(((i + 1) / files.length) * 100),
        }))
      }

      // Update state with new files
      setUploadState((prev) => ({
        ...prev,
        files: [...prev.files, ...newFiles],
        isUploading: false,
        progress: 0,
      }))

      // Mark as persisted
      const persistedFiles = newFiles.map((f) => ({ ...f, isPersisted: true }))
      setUploadState((prev) => ({
        ...prev,
        files: [...prev.files.filter((f) => !newFiles.find((nf) => nf.fileId === f.fileId)), ...persistedFiles],
      }))

      onFilesUploaded?.(persistedFiles)
    } catch (error) {
      setUploadState((prev) => ({
        ...prev,
        isUploading: false,
        error: error instanceof Error ? error.message : "Upload failed",
      }))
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

    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.currentTarget.files && e.currentTarget.files.length > 0) {
      handleFileUpload(e.currentTarget.files)
    }
  }

  const handleRemoveFile = (fileId: string) => {
    setUploadState((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.fileId !== fileId),
    }))
  }

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset? All uploaded files and analysis data will be removed.")) {
      // Clear from persistence
      persistenceService.clearSessionState(sessionId)

      // Reset local state
      setUploadState({
        files: [],
        isUploading: false,
        progress: 0,
      })

      onReset?.()
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-12 text-center transition cursor-pointer ${
          isDragging ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xls,.xlsx,.rtf"
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploadState.isUploading}
          multiple
        />

        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground mb-2">
              {isDragging ? "Drop your files here" : "Drag and drop your files"}
            </p>
            <p className="text-muted-foreground mb-4">or click to browse</p>
          </div>

          <Button onClick={() => fileInputRef.current?.click()} disabled={uploadState.isUploading}>
            {uploadState.isUploading ? "Processing..." : "Select Files"}
          </Button>

          <p className="text-xs text-muted-foreground">Supported formats: .xls, .xlsx, .rtf</p>
        </div>
      </div>

      {/* Upload Progress */}
      {uploadState.isUploading && (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Uploading files...</span>
            <span className="text-primary font-semibold">{uploadState.progress}%</span>
          </div>
          <div className="w-full bg-border rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${uploadState.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error Display */}
      {uploadState.error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Upload Error</p>
            <p className="text-sm text-destructive/80">{uploadState.error}</p>
          </div>
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadState.files.length > 0 && (
        <div className="bg-card rounded-lg border border-border">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-foreground">Uploaded Files</h4>
              <p className="text-sm text-muted-foreground">Files are automatically saved</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="text-destructive hover:text-destructive bg-transparent"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Session
            </Button>
          </div>
          <div className="divide-y divide-border">
            {uploadState.files.map((file) => (
              <div key={file.fileId} className="p-4 flex items-center justify-between hover:bg-muted/50 transition">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Upload className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{file.originalName}</p>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{formatBytes(file.fileSize)}</span>
                      {file.isPersisted && (
                        <span className="flex items-center gap-1 text-emerald-500">
                          <Check className="w-3 h-3" />
                          Saved
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveFile(file.fileId)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
