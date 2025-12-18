"use client"

import type React from "react"

import { useState, useCallback } from "react"
import {
  Upload,
  FileSpreadsheet,
  Search,
  ArrowUpDown,
  Download,
  Clock,
  Phone,
  MapPin,
  Users,
  Calendar,
  Navigation,
} from "lucide-react"
import * as XLSX from "xlsx"
import CDRCharts from "./cdr-charts"
import LocationTracking from "./location-tracking"
import ColumnMappingDialog, { type ColumnMapping } from "./column-mapping-dialog"
import { parseDateTime } from "@/lib/date-parser"

interface CDRRecord {
  bParty: string
  callDate: string
  callTime: string
  duration: number
  callType: string
  imei?: string
  lac?: string
  cellId?: string
  location?: string
}

interface BPartyAnalysis {
  bParty: string
  totalCalls: number
  totalDuration: number
  firstCall: string
  lastCall: string
}

interface AnalysisResult {
  records: CDRRecord[]
  uniqueBParties: BPartyAnalysis[]
  top100: BPartyAnalysis[]
  summary: {
    totalCalls: number
    totalDuration: number
    uniqueNumbers: number
    dateRange: { start: string; end: string }
    lastBTS: string
  }
}

export default function CDRAnalyzer() {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [activeTab, setActiveTab] = useState<"summary" | "bparty" | "top100" | "charts" | "location">("summary")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: keyof BPartyAnalysis; direction: "asc" | "desc" }>({
    key: "totalCalls",
    direction: "desc",
  })

  const [showMappingDialog, setShowMappingDialog] = useState(false)
  const [pendingFileData, setPendingFileData] = useState<{
    headers: string[]
    rows: unknown[][]
  } | null>(null)

  const handleFilePreProcess = useCallback(async (file: File) => {
    setIsProcessing(true)
    setProgress(10)

    try {
      const data = await file.arrayBuffer()
      setProgress(30)

      const workbook = XLSX.read(data, { type: "array" })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][]
      setProgress(50)

      const headers = (jsonData[0] as string[]).map((h) => String(h || `Column ${jsonData[0].indexOf(h) + 1}`))
      const rows = jsonData.slice(1).filter((row) => row && (row as unknown[]).length > 0)

      setPendingFileData({ headers, rows })
      setShowMappingDialog(true)
      setIsProcessing(false)
    } catch (error) {
      console.error("Error reading file:", error)
      alert("Error reading file. Please ensure it's a valid Excel file.")
      setIsProcessing(false)
    }
  }, [])

  const processFileWithMapping = useCallback(
    (mapping: ColumnMapping) => {
      if (!pendingFileData) return

      setShowMappingDialog(false)
      setIsProcessing(true)
      setProgress(60)

      try {
        const { headers, rows } = pendingFileData
        const records: CDRRecord[] = []

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i] as (string | number)[]
          if (!row || row.length === 0) continue

          const bParty = mapping.bParty >= 0 ? String(row[mapping.bParty] || "").trim() : ""
          if (!bParty) continue

          const rawDate = mapping.date >= 0 ? String(row[mapping.date] || "") : ""
          const rawTime = mapping.dateTimeCombined ? "" : mapping.time >= 0 ? String(row[mapping.time] || "") : ""

          const parsed = parseDateTime(rawDate, rawTime, mapping.dateTimeFormat)

          // Parse duration - handle various formats (seconds, HH:MM:SS, etc.)
          let duration = 0
          if (mapping.duration >= 0) {
            const durationVal = row[mapping.duration]
            if (typeof durationVal === "number") {
              duration = Math.round(durationVal)
            } else {
              const durationStr = String(durationVal || "")
              // Check if HH:MM:SS format
              if (durationStr.includes(":")) {
                const parts = durationStr.split(":").map(Number)
                if (parts.length === 3) {
                  duration = parts[0] * 3600 + parts[1] * 60 + parts[2]
                } else if (parts.length === 2) {
                  duration = parts[0] * 60 + parts[1]
                }
              } else {
                duration = Number.parseInt(durationStr) || 0
              }
            }
          }

          records.push({
            bParty,
            callDate: parsed.date,
            callTime: parsed.time,
            duration,
            callType: mapping.callType >= 0 ? String(row[mapping.callType] || "Voice") : "Voice",
            imei: mapping.imei >= 0 ? String(row[mapping.imei] || "") : undefined,
            lac: mapping.lac >= 0 ? String(row[mapping.lac] || "") : undefined,
            cellId: mapping.cellId >= 0 ? String(row[mapping.cellId] || "") : undefined,
            location: mapping.location >= 0 ? String(row[mapping.location] || "") : undefined,
          })

          // Update progress periodically
          if (i % 1000 === 0) {
            setProgress(60 + Math.round((i / rows.length) * 20))
          }
        }

        setProgress(85)

        // Analyze B-parties
        const bPartyMap = new Map<string, BPartyAnalysis>()
        let totalDuration = 0
        let firstDate = ""
        let lastDate = ""
        let lastBTS = ""

        records.forEach((record) => {
          const existing = bPartyMap.get(record.bParty)
          const callDateTime = `${record.callDate} ${record.callTime}`

          if (existing) {
            existing.totalCalls++
            existing.totalDuration += record.duration
            if (callDateTime < existing.firstCall) existing.firstCall = callDateTime
            if (callDateTime > existing.lastCall) existing.lastCall = callDateTime
          } else {
            bPartyMap.set(record.bParty, {
              bParty: record.bParty,
              totalCalls: 1,
              totalDuration: record.duration,
              firstCall: callDateTime,
              lastCall: callDateTime,
            })
          }

          totalDuration += record.duration
          if (!firstDate || callDateTime < firstDate) firstDate = callDateTime
          if (!lastDate || callDateTime > lastDate) {
            lastDate = callDateTime
            if (record.lac && record.cellId) {
              lastBTS = `LAC: ${record.lac}, Cell ID: ${record.cellId}`
            } else if (record.location) {
              lastBTS = record.location
            }
          }
        })

        const uniqueBParties = Array.from(bPartyMap.values())
        const top100 = [...uniqueBParties]
          .sort((a, b) => b.totalCalls - a.totalCalls)
          .slice(0, 100)
          .map((item, index) => ({ ...item, rank: index + 1 }))

        setProgress(100)

        setAnalysisResult({
          records,
          uniqueBParties,
          top100,
          summary: {
            totalCalls: records.length,
            totalDuration,
            uniqueNumbers: uniqueBParties.length,
            dateRange: { start: firstDate, end: lastDate },
            lastBTS: lastBTS || "N/A",
          },
        })

        setPendingFileData(null)
      } catch (error) {
        console.error("Error processing file:", error)
        alert("Error processing file. Please check your column mappings and try again.")
      } finally {
        setIsProcessing(false)
      }
    },
    [pendingFileData],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file && (file.name.endsWith(".xlsx") || file.name.endsWith(".xls"))) {
        handleFilePreProcess(file)
      } else {
        alert("Please upload an Excel file (.xls or .xlsx)")
      }
    },
    [handleFilePreProcess],
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFilePreProcess(file)
    },
    [handleFilePreProcess],
  )

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleSort = (key: keyof BPartyAnalysis) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }))
  }

  const sortedData = (data: BPartyAnalysis[]) => {
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key]
      const bVal = b[sortConfig.key]
      const modifier = sortConfig.direction === "asc" ? 1 : -1
      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * modifier
      }
      return String(aVal).localeCompare(String(bVal)) * modifier
    })
  }

  const filteredBParties = analysisResult?.uniqueBParties.filter((item) => item.bParty.includes(searchTerm)) || []

  const exportToExcel = (data: BPartyAnalysis[], filename: string) => {
    const ws = XLSX.utils.json_to_sheet(
      data.map((item) => ({
        "B-Party Number": item.bParty,
        "Total Calls": item.totalCalls,
        "Total Duration": formatDuration(item.totalDuration),
        "First Call": item.firstCall,
        "Last Call": item.lastCall,
      })),
    )
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Analysis")
    XLSX.writeFile(wb, `${filename}.xlsx`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">RTF CDR Analyzer</h2>
        <p className="text-muted-foreground">Upload and analyze Call Detail Records</p>
      </div>

      <ColumnMappingDialog
        isOpen={showMappingDialog}
        onClose={() => {
          setShowMappingDialog(false)
          setPendingFileData(null)
          setIsProcessing(false)
        }}
        onConfirm={processFileWithMapping}
        headers={pendingFileData?.headers || []}
        sampleData={(pendingFileData?.rows.slice(0, 10) as (string | number)[][]) || []}
      />

      {/* Upload Section */}
      {!analysisResult && !showMappingDialog && (
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition ${
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          {isProcessing ? (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <FileSpreadsheet className="w-8 h-8 text-primary animate-pulse" />
              </div>
              <p className="text-lg font-medium text-foreground">Reading CDR file...</p>
              <div className="w-64 mx-auto bg-muted rounded-full h-2 overflow-hidden">
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-sm text-muted-foreground">{progress}% complete</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <p className="text-lg font-medium text-foreground mb-2">Drag & drop your CDR file here</p>
              <p className="text-sm text-muted-foreground mb-4">
                Supports .xls and .xlsx formats with any column structure
              </p>
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg cursor-pointer hover:bg-primary/90 transition">
                <FileSpreadsheet className="w-5 h-5" />
                Select File
                <input type="file" accept=".xls,.xlsx" className="hidden" onChange={handleFileSelect} />
              </label>
            </>
          )}
        </div>
      )}

      {/* Analysis Results */}
      {analysisResult && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAnalysisResult(null)}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition text-sm"
              >
                Upload New File
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportToExcel(analysisResult.uniqueBParties, "CDR_Analysis")}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition text-sm"
              >
                <Download className="w-4 h-4" />
                Export All
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-border pb-2">
            {[
              { id: "summary", label: "Executive Summary", icon: Users },
              { id: "bparty", label: "Unique B-Party", icon: Phone },
              { id: "top100", label: "Top 100", icon: Calendar },
              { id: "charts", label: "Visualizations", icon: Navigation },
              { id: "location", label: "Location Tracking", icon: MapPin },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {tab.icon && <tab.icon className="w-4 h-4" />}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Executive Summary */}
          {activeTab === "summary" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SummaryCard
                icon={Users}
                label="Total Unique B-party Numbers"
                value={analysisResult.summary.uniqueNumbers.toLocaleString()}
                color="text-chart-1"
              />
              <SummaryCard
                icon={Phone}
                label="Total Calls"
                value={analysisResult.summary.totalCalls.toLocaleString()}
                color="text-chart-2"
              />
              <SummaryCard
                icon={Clock}
                label="Total Call Duration"
                value={formatDuration(analysisResult.summary.totalDuration)}
                color="text-chart-3"
              />
              <SummaryCard
                icon={Calendar}
                label="Data Coverage Period"
                value={`${analysisResult.summary.dateRange.start.split(" ")[0] || "N/A"} → ${analysisResult.summary.dateRange.end.split(" ")[0] || "N/A"}`}
                color="text-chart-4"
              />
              <SummaryCard
                icon={MapPin}
                label="Last Known BTS Location"
                value={analysisResult.summary.lastBTS}
                color="text-chart-5"
                className="md:col-span-2"
              />
            </div>
          )}

          {/* Unique B-Party Table */}
          {activeTab === "bparty" && (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4">
                <h3 className="font-semibold text-card-foreground">Unique B-Party Analysis</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      {[
                        { key: "bParty", label: "B-Party Number" },
                        { key: "totalCalls", label: "Total Calls" },
                        { key: "totalDuration", label: "Total Duration" },
                        { key: "firstCall", label: "First Call" },
                        { key: "lastCall", label: "Last Call" },
                      ].map((col) => (
                        <th
                          key={col.key}
                          className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted/80 transition"
                          onClick={() => handleSort(col.key as keyof BPartyAnalysis)}
                        >
                          <div className="flex items-center gap-1">
                            {col.label}
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sortedData(filteredBParties)
                      .slice(0, 100)
                      .map((item, idx) => (
                        <tr key={idx} className="hover:bg-muted/30 transition">
                          <td className="px-4 py-3 text-sm font-mono text-foreground">{item.bParty}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{item.totalCalls}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{formatDuration(item.totalDuration)}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{item.firstCall}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{item.lastCall}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-border text-sm text-muted-foreground">
                Showing {Math.min(100, filteredBParties.length)} of {filteredBParties.length} records
              </div>
            </div>
          )}

          {/* Top 100 Table */}
          {activeTab === "top100" && (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4">
                <h3 className="font-semibold text-card-foreground">Top 100 B-Party Numbers</h3>
                <button
                  onClick={() => exportToExcel(analysisResult.top100, "Top_100_BParty")}
                  className="flex items-center gap-2 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition text-sm"
                >
                  <Download className="w-4 h-4" />
                  Export Top 100
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        B-Party Number
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Total Calls
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Total Duration
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        First Call
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Last Call
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {analysisResult.top100.map((item, idx) => (
                      <tr key={idx} className="hover:bg-muted/30 transition">
                        <td className="px-4 py-3 text-sm font-bold text-primary">{idx + 1}</td>
                        <td className="px-4 py-3 text-sm font-mono text-foreground">{item.bParty}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{item.totalCalls}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{formatDuration(item.totalDuration)}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{item.firstCall}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{item.lastCall}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Charts Tab */}
          {activeTab === "charts" && <CDRCharts records={analysisResult.records} />}

          {/* Location Tracking Tab */}
          {activeTab === "location" && <LocationTracking records={analysisResult.records} />}
        </div>
      )}
    </div>
  )
}

// Summary Card Component
function SummaryCard({
  icon: Icon,
  label,
  value,
  color,
  className = "",
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  color: string
  className?: string
}) {
  return (
    <div className={`bg-card rounded-xl border border-border p-6 ${className}`}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-xl font-bold text-foreground truncate">{value}</p>
        </div>
      </div>
    </div>
  )
}
