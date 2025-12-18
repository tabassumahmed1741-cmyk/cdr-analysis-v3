"use client"

import { useEffect, useState, useRef } from "react"
import { ArrowUpDown, Download, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Column {
  key: string
  label: string
  sortable?: boolean
  format?: (value: unknown) => string
}

interface RealTimeTableProps {
  title: string
  dataUrl: string
  columns: Column[]
  refreshInterval?: number
  pageSize?: number
  exportable?: boolean
}

type TableRow = Record<string, unknown>

export default function RealTimeTable({
  title,
  dataUrl,
  columns,
  refreshInterval = 10000,
  pageSize = 50,
  exportable = true,
}: RealTimeTableProps) {
  const [data, setData] = useState<TableRow[]>([])
  const [filteredData, setFilteredData] = useState<TableRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    try {
      const response = await fetch(dataUrl)
      if (response.ok) {
        const result = await response.json()
        setData(result.data || [])
        setFilteredData(result.data || [])
        setLastUpdate(new Date())
      }
    } catch (error) {
      console.error("[v0] Failed to fetch table data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    if (refreshInterval > 0) {
      intervalRef.current = setInterval(fetchData, refreshInterval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [dataUrl, refreshInterval])

  useEffect(() => {
    let filtered = [...data]

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((row) =>
        Object.values(row).some((value) => String(value).toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key]
        const bValue = b[sortConfig.key]

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1
        return 0
      })
    }

    setFilteredData(filtered)
    setCurrentPage(1)
  }, [data, searchQuery, sortConfig])

  const handleSort = (key: string) => {
    setSortConfig((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "asc" }
      }
      if (current.direction === "asc") {
        return { key, direction: "desc" }
      }
      return null
    })
  }

  const handleExport = () => {
    // Convert to CSV
    const headers = columns.map((col) => col.label).join(",")
    const rows = filteredData.map((row) =>
      columns
        .map((col) => {
          const value = row[col.key]
          return col.format ? col.format(value) : String(value)
        })
        .join(","),
    )
    const csv = [headers, ...rows].join("\n")

    // Download
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${title.replace(/\s+/g, "_")}_${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Pagination
  const totalPages = Math.ceil(filteredData.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, filteredData.length)
  const currentData = filteredData.slice(startIndex, endIndex)

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Updated: {lastUpdate.toLocaleTimeString()}</span>
            <Button size="sm" variant="outline" onClick={fetchData} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
            {exportable && (
              <Button size="sm" variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
          <span className="text-sm text-muted-foreground">
            Showing {startIndex + 1}-{endIndex} of {filteredData.length} records
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="text-left p-4 font-semibold text-sm text-foreground">
                  {column.sortable ? (
                    <button
                      onClick={() => handleSort(column.key)}
                      className="flex items-center gap-2 hover:text-primary transition"
                    >
                      {column.label}
                      <ArrowUpDown className="w-4 h-4" />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-12 text-center">
                  <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">Loading data...</p>
                </td>
              </tr>
            ) : currentData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-12 text-center text-muted-foreground">
                  No data available
                </td>
              </tr>
            ) : (
              currentData.map((row, idx) => (
                <tr key={idx} className="border-t border-border hover:bg-muted/30 transition">
                  {columns.map((column) => (
                    <td key={column.key} className="p-4 text-sm text-muted-foreground">
                      {column.format ? column.format(row[column.key]) : String(row[column.key] || "-")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
