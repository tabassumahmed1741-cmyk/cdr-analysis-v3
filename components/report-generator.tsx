"use client"

import { useState } from "react"
import { FileText, Download, FileSpreadsheet, FileJson, File, CheckCircle } from "lucide-react"

export default function ReportGenerator() {
  const [selectedFormat, setSelectedFormat] = useState<string>("excel")

  const formats = [
    { id: "excel", name: "Excel Report", icon: FileSpreadsheet, ext: ".xlsx" },
    { id: "pdf", name: "PDF Report", icon: File, ext: ".pdf" },
    { id: "csv", name: "CSV Export", icon: FileText, ext: ".csv" },
    { id: "json", name: "JSON Data", icon: FileJson, ext: ".json" },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <FileText className="w-7 h-7 text-indigo-500" />
          Report Generator
        </h2>
        <p className="text-muted-foreground mt-1">
          Produce comprehensive reports of analyses for investigation and case documentation
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Options */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-lg mb-4">Report Configuration</h3>

            {/* Data Selection */}
            <div className="mb-6">
              <h4 className="font-medium mb-3">Select Data to Include</h4>
              <div className="space-y-2">
                {[
                  "Executive Summary",
                  "B-Party Analysis",
                  "Top 100 Rankings",
                  "Location Tracking",
                  "Call Frequency Charts",
                  "BTS Location Data",
                  "Timeline Analysis",
                ].map((item) => (
                  <label key={item} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-input" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Format Selection */}
            <div>
              <h4 className="font-medium mb-3">Export Format</h4>
              <div className="grid grid-cols-2 gap-3">
                {formats.map((format) => (
                  <button
                    key={format.id}
                    onClick={() => setSelectedFormat(format.id)}
                    className={`p-4 rounded-lg border transition flex items-center gap-3 ${
                      selectedFormat === format.id
                        ? "border-indigo-500 bg-indigo-500/10"
                        : "border-border hover:border-indigo-500/50"
                    }`}
                  >
                    <format.icon
                      className={`w-6 h-6 ${selectedFormat === format.id ? "text-indigo-500" : "text-muted-foreground"}`}
                    />
                    <div className="text-left">
                      <p className="font-medium">{format.name}</p>
                      <p className="text-xs text-muted-foreground">{format.ext}</p>
                    </div>
                    {selectedFormat === format.id && <CheckCircle className="w-5 h-5 text-indigo-500 ml-auto" />}
                  </button>
                ))}
              </div>
            </div>

            <button className="mt-6 w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium transition flex items-center justify-center gap-2">
              <Download className="w-5 h-5" />
              Generate Report
            </button>
          </div>
        </div>

        {/* Recent Reports */}
        <div>
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-lg mb-4">Recent Reports</h3>
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No recent reports</p>
              <p className="text-xs text-muted-foreground mt-1">Generated reports will appear here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
