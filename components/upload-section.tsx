"use client"

import type React from "react"

import { useState, useRef } from "react"

interface UploadSectionProps {
  onUpload: (file: File) => void
  isLoading: boolean
  error: string
}

export default function UploadSection({ onUpload, isLoading, error }: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.name.endsWith(".xls") || file.name.endsWith(".xlsx") || file.name.endsWith(".rtf")) {
        onUpload(file)
      } else {
        alert("Please upload an Excel (.xls, .xlsx) or RTF file")
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      onUpload(files[0])
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary to-primary/70 rounded-lg p-8 text-primary-foreground">
        <h2 className="text-3xl font-bold mb-2">CDR Analysis Tool</h2>
        <p className="text-primary-foreground/80">Upload your Excel or RTF file to begin comprehensive CDR analysis</p>
      </div>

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
          disabled={isLoading}
        />

        <div className="space-y-4">
          <div className="text-4xl">📁</div>
          <div>
            <p className="text-lg font-semibold text-foreground mb-2">
              {isDragging ? "Drop your file here" : "Drag and drop your CDR file"}
            </p>
            <p className="text-muted-foreground mb-4">or click to browse</p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50 font-medium"
          >
            {isLoading ? "Processing..." : "Select File"}
          </button>

          <p className="text-xs text-muted-foreground">Supported formats: .xls, .xlsx, .rtf</p>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Processing file...</span>
            <span className="text-primary font-semibold">Processing</span>
          </div>
          <div className="w-full bg-border rounded-full h-2 overflow-hidden">
            <div className="bg-primary h-full animate-pulse" />
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  )
}
