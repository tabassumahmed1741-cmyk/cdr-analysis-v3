"use client"

import type React from "react"

import { useState, useRef } from "react"
import { queryBatchCells, OPERATORS } from "@/lib/unwired-labs"

interface BatchCDRRecord {
  time: string
  caller: string
  callee: string
  duration: string
  mnc: number
  lac: number
  cid: number
}

interface EnrichedCDRRecord extends BatchCDRRecord {
  operator: string
  lat: number | null
  lon: number | null
  address: string
  accuracy: number
  timestamp: string
}

interface BatchRTFUploadProps {
  onAddResults?: (results: EnrichedCDRRecord[]) => void
}

export default function BatchRTFUpload({ onAddResults }: BatchRTFUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [results, setResults] = useState<EnrichedCDRRecord[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const extractCDRFromRTF = (text: string): BatchCDRRecord[] => {
    const records: BatchCDRRecord[] = []
    const lines = text.split(/\n|\r/)

    for (const line of lines) {
      const parts = line.trim().split(/\s+/)
      if (parts.length >= 7) {
        try {
          records.push({
            time: parts[0],
            caller: parts[1],
            callee: parts[2],
            duration: parts[3],
            mnc: Number.parseInt(parts[4], 10),
            lac: Number.parseInt(parts[5], 10),
            cid: Number.parseInt(parts[6], 10),
          })
        } catch (e) {
          console.error("[v0] CDR extraction error:", e)
        }
      }
    }

    return records
  }

  const processCDRFile = async (file: File) => {
    setLoading(true)
    setError("")

    try {
      const text = await file.text()
      const cdrs = extractCDRFromRTF(text)

      if (cdrs.length === 0) {
        setError("No valid CDR records found in file")
        setLoading(false)
        return
      }

      const cells = cdrs.map((cdr) => ({
        mnc: cdr.mnc,
        lac: cdr.lac,
        cid: cdr.cid,
        radio: "gsm",
      }))

      const locations = await queryBatchCells(cells)

      const enriched: EnrichedCDRRecord[] = cdrs.map((cdr, idx) => ({
        ...cdr,
        operator: OPERATORS[cdr.mnc as keyof typeof OPERATORS] || `MNC ${cdr.mnc}`,
        lat: locations[idx]?.lat || null,
        lon: locations[idx]?.lon || null,
        address: locations[idx]?.address || "N/A",
        accuracy: locations[idx]?.accuracy || 0,
        timestamp: new Date().toISOString(),
      }))

      setResults(enriched)
      onAddResults?.(enriched)
    } catch (err) {
      setError(err instanceof Error ? err.message : "File processing failed")
    } finally {
      setLoading(false)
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

    const files = e.dataTransfer.files
    if (files.length > 0 && files[0].name.endsWith(".rtf")) {
      processCDRFile(files[0])
    } else {
      setError("Please upload an RTF file")
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processCDRFile(e.target.files[0])
    }
  }

  return (
    <div className="space-y-6">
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
          accept=".rtf"
          onChange={handleFileSelect}
          className="hidden"
          disabled={loading}
        />

        <div className="space-y-4">
          <div className="text-4xl">📄</div>
          <div>
            <p className="text-lg font-semibold text-foreground mb-2">
              {isDragging ? "Drop RTF file here" : "Upload CDR RTF File"}
            </p>
            <p className="text-muted-foreground mb-4">Drag and drop or click to browse</p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50 font-medium"
          >
            {loading ? "Processing..." : "Select File"}
          </button>

          <p className="text-xs text-muted-foreground">
            Format: RTF with CDR records (time caller callee duration mnc lac cid)
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="bg-card rounded-lg border border-border p-6 overflow-x-auto">
          <h3 className="text-lg font-bold text-foreground mb-4">Analysis Results ({results.length} records)</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Time</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Caller</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Callee</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Duration</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Operator</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">LAC</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">CID</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Address</th>
                <th className="text-left py-3 px-2 text-muted-foreground font-semibold">Coordinates</th>
              </tr>
            </thead>
            <tbody>
              {results.map((record, idx) => (
                <tr key={idx} className="border-b border-border hover:bg-muted/30 transition">
                  <td className="py-3 px-2 text-foreground text-xs">{record.time}</td>
                  <td className="py-3 px-2 text-foreground">{record.caller}</td>
                  <td className="py-3 px-2 text-foreground">{record.callee}</td>
                  <td className="py-3 px-2 text-foreground">{record.duration}</td>
                  <td className="py-3 px-2 text-foreground font-medium">{record.operator}</td>
                  <td className="py-3 px-2 text-foreground">{record.lac}</td>
                  <td className="py-3 px-2 text-foreground">{record.cid}</td>
                  <td className="py-3 px-2 text-muted-foreground text-xs">{record.address}</td>
                  <td className="py-3 px-2 text-foreground text-xs">
                    {record.lat && record.lon ? `${record.lat.toFixed(4)}, ${record.lon.toFixed(4)}` : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
