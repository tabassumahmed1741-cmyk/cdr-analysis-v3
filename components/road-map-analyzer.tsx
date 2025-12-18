"use client"

import { useState } from "react"
import { Map, Upload, Route, MapPin, Clock, Download } from "lucide-react"

export default function RoadMapAnalyzer() {
  const [activeTab, setActiveTab] = useState<"upload" | "visualization" | "timeline">("upload")

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <Map className="w-7 h-7 text-green-500" />
          RTF Road Map Analyzer
        </h2>
        <p className="text-muted-foreground mt-1">Map and visualize movement or connection data over geospatial maps</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border pb-2">
        {[
          { id: "upload" as const, label: "Upload Data", icon: Upload },
          { id: "visualization" as const, label: "Map View", icon: MapPin },
          { id: "timeline" as const, label: "Timeline", icon: Clock },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              activeTab === tab.id ? "bg-green-500 text-white" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-card rounded-xl border border-border p-6">
        {activeTab === "upload" && (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-border rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload Location Data</h3>
              <p className="text-muted-foreground mb-4">
                Upload files containing location coordinates for visualization
              </p>
              <button className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition">
                Select Files
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Route className="w-5 h-5 text-green-500" />
                  <span className="font-medium">Route Tracking</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Visualize movement patterns and routes on interactive maps
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Download className="w-5 h-5 text-green-500" />
                  <span className="font-medium">Export Maps</span>
                </div>
                <p className="text-sm text-muted-foreground">Export map visualizations for reports and presentations</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "visualization" && (
          <div className="h-[500px] bg-muted/50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Upload location data to view map</p>
            </div>
          </div>
        )}

        {activeTab === "timeline" && (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Timeline View</h3>
            <p className="text-muted-foreground">Location timeline will appear here after data upload</p>
          </div>
        )}
      </div>
    </div>
  )
}
