"use client"

import { useState } from "react"
import Header from "./header"
import UploadSection from "./upload-section"
import ExecutiveSummary from "./executive-summary"
import DataTables from "./data-tables"
import Visualizations from "./visualizations"
import Footer from "./footer"
import QueryTabs from "./query-tabs"

export interface CDRData {
  summary: {
    uniqueBParties: number
    totalCalls: number
    totalDuration: string
    dataStart: string
    dataEnd: string
    lastBTS: string
  }
  bParties: Array<{
    number: string
    calls: number
    duration: string
    firstCall: string
    lastCall: string
  }>
  top100: Array<{
    rank: number
    number: string
    calls: number
    duration: string
    firstCall: string
    lastCall: string
  }>
  frequencies: {
    hourly: Array<{ hour: number; count: number }>
    daily: Array<{ day: string; count: number }>
  }
  btsList: Array<{
    location: string
    count: number
  }>
}

interface DashboardProps {
  username: string
  onLogout: () => void
}

export default function Dashboard({ username, onLogout }: DashboardProps) {
  const [activeSection, setActiveSection] = useState<"upload" | "query">("upload")
  const [cdrData, setCdrData] = useState<CDRData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleFileUpload = async (file: File) => {
    setIsLoading(true)
    setError("")

    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch("/api/analysis/process", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("File processing failed")
      }

      const data = await response.json()
      setCdrData(data)
      setActiveSection("upload")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header username={username} onLogout={onLogout} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        <div className="flex gap-4 mb-8 border-b border-border">
          <button
            onClick={() => setActiveSection("upload")}
            className={`px-4 py-3 font-medium transition border-b-2 ${
              activeSection === "upload"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Upload & Analyze
          </button>
          <button
            onClick={() => setActiveSection("query")}
            className={`px-4 py-3 font-medium transition border-b-2 ${
              activeSection === "query"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Geolocation Queries
          </button>
        </div>

        {activeSection === "upload" && (
          <>
            {!cdrData ? (
              <UploadSection onUpload={handleFileUpload} isLoading={isLoading} error={error} />
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-foreground">Analysis Results</h2>
                  <button
                    onClick={() => setCdrData(null)}
                    className="px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition"
                  >
                    Upload New File
                  </button>
                </div>

                <ExecutiveSummary data={cdrData.summary} />
                <Visualizations data={cdrData} />
                <DataTables data={cdrData} />
              </div>
            )}
          </>
        )}

        {activeSection === "query" && <QueryTabs />}
      </main>

      <Footer />
    </div>
  )
}
