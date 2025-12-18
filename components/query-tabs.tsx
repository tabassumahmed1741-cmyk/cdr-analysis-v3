"use client"

import { useState } from "react"
import SingleCellQuery from "./single-cell-query"
import BatchRTFUpload from "./batch-rtf-upload"
import type { LocationData } from "@/lib/types"

interface QueryHistoryItem {
  operator?: string
  timestamp: number
  length?: number
  data?: LocationData | LocationData[]
}

export default function QueryTabs() {
  const [activeTab, setActiveTab] = useState<"single" | "batch">("single")
  const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([])

  const handleAddResult = (result: QueryHistoryItem) => {
    setQueryHistory((prev) => [result, ...prev])
  }

  const handleBatchResults = (results: LocationData[]) => {
    const historyItem: QueryHistoryItem = {
      timestamp: Date.now(),
      length: results.length,
      data: results,
    }
    setQueryHistory((prev) => [historyItem, ...prev])
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveTab("single")}
          className={`px-4 py-3 font-medium transition border-b-2 ${
            activeTab === "single"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Single Cell Query
        </button>
        <button
          onClick={() => setActiveTab("batch")}
          className={`px-4 py-3 font-medium transition border-b-2 ${
            activeTab === "batch"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Batch RTF Upload
        </button>
      </div>

      {activeTab === "single" && <SingleCellQuery onAddResult={handleAddResult} />}
      {activeTab === "batch" && <BatchRTFUpload onAddResults={handleBatchResults} />}

      {queryHistory.length > 0 && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Query History</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {queryHistory.slice(0, 10).map((item, idx) => (
              <div key={idx} className="p-3 bg-muted rounded border border-border text-sm">
                <p className="text-foreground font-medium">
                  {item.operator || (item.length ? `Batch (${item.length} records)` : "Single Query")}
                </p>
                <p className="text-muted-foreground text-xs mt-1">{new Date(item.timestamp).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
