"use client"

import { useState } from "react"
import { GitBranch, Upload, Network, Users, Search } from "lucide-react"

export default function MutualConnectionAnalyzer() {
  const [activeTab, setActiveTab] = useState<"upload" | "analysis" | "network">("upload")

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <GitBranch className="w-7 h-7 text-orange-500" />
          RTF Mutual Connection Analyzer
        </h2>
        <p className="text-muted-foreground mt-1">Identify and map mutual communications between multiple parties</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border pb-2">
        {[
          { id: "upload" as const, label: "Upload Files", icon: Upload },
          { id: "analysis" as const, label: "Cross-Match", icon: Search },
          { id: "network" as const, label: "Network View", icon: Network },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              activeTab === tab.id ? "bg-orange-500 text-white" : "text-muted-foreground hover:bg-muted"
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
              <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-orange-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Upload Multiple CDR Files</h3>
              <p className="text-muted-foreground mb-4">Upload 2 or more files to find mutual connections</p>
              <button className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition">
                Select Multiple Files
              </button>
              <p className="text-xs text-muted-foreground mt-4">Minimum 2 files required for cross-matching analysis</p>
            </div>

            <div className="p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
              <h4 className="font-medium text-foreground mb-2">Analysis Types</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {["A-Party Matching", "B-Party Matching", "IMEI Matching", "BTS Matching"].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked className="rounded border-input" />
                    {type}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Upload Files First</h3>
            <p className="text-muted-foreground">Upload multiple files to start cross-matching analysis</p>
          </div>
        )}

        {activeTab === "network" && (
          <div className="h-[500px] bg-muted/50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Network className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Network visualization will appear after analysis</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
