"use client"

import { useState } from "react"
import type { CDRData } from "./dashboard"

interface DataTablesProps {
  data: CDRData
}

export default function DataTables({ data }: DataTablesProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<"calls" | "duration">("calls")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredBParties = data.bParties
    .filter((bp) => bp.number.includes(searchTerm))
    .sort((a, b) => {
      let compareVal = 0
      if (sortBy === "calls") {
        compareVal = a.calls - b.calls
      } else {
        const aDuration = Number.parseInt(a.duration.split(":")[0])
        const bDuration = Number.parseInt(b.duration.split(":")[0])
        compareVal = aDuration - bDuration
      }
      return sortOrder === "asc" ? compareVal : -compareVal
    })

  return (
    <div className="space-y-8">
      {/* Unique B-Party Table */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-foreground">Unique B-Party Numbers</h3>
          <span className="text-muted-foreground text-sm">{filteredBParties.length} entries</span>
        </div>

        <div className="mb-4 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Search phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "calls" | "duration")}
            className="px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
          >
            <option value="calls">Sort by Calls</option>
            <option value="duration">Sort by Duration</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium"
          >
            {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="px-4 py-3 text-left font-semibold text-foreground">B-Party Number</th>
                <th className="px-4 py-3 text-center font-semibold text-foreground">Total Calls</th>
                <th className="px-4 py-3 text-center font-semibold text-foreground">Duration</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">First Call</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Last Call</th>
              </tr>
            </thead>
            <tbody>
              {filteredBParties.map((bp, idx) => (
                <tr key={idx} className="border-b border-border hover:bg-background/50 transition">
                  <td className="px-4 py-3 font-mono font-semibold text-primary">{bp.number}</td>
                  <td className="px-4 py-3 text-center text-foreground">{bp.calls}</td>
                  <td className="px-4 py-3 text-center text-foreground">{bp.duration}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{bp.firstCall}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{bp.lastCall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 100 B-Party Table */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-xl font-bold text-foreground mb-6">Top 100 B-Party Numbers</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="px-4 py-3 text-center font-semibold text-foreground">Rank</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">B-Party Number</th>
                <th className="px-4 py-3 text-center font-semibold text-foreground">Total Calls</th>
                <th className="px-4 py-3 text-center font-semibold text-foreground">Duration</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">First Call</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Last Call</th>
              </tr>
            </thead>
            <tbody>
              {data.top100.map((bp) => (
                <tr key={bp.rank} className="border-b border-border hover:bg-background/50 transition">
                  <td className="px-4 py-3 text-center font-bold text-primary">#{bp.rank}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-foreground">{bp.number}</td>
                  <td className="px-4 py-3 text-center text-foreground">{bp.calls}</td>
                  <td className="px-4 py-3 text-center text-foreground">{bp.duration}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{bp.firstCall}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{bp.lastCall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
