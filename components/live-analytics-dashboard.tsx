"use client"

import { Activity, TrendingUp, Users, MapPin } from "lucide-react"
import RealTimeChart from "./real-time-chart"
import RealTimeTable from "./real-time-table"
import NetworkGraph from "./network-graph"

export default function LiveAnalyticsDashboard() {
  const tableColumns = [
    { key: "phone", label: "Phone Number", sortable: true },
    { key: "location", label: "Location", sortable: true },
    { key: "timestamp", label: "Timestamp", sortable: true, format: (val: number) => new Date(val).toLocaleString() },
    { key: "duration", label: "Duration (s)", sortable: true },
    { key: "type", label: "Type", sortable: true },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Live Analytics Dashboard</h2>
          <p className="text-muted-foreground">Real-time data visualization and monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-muted-foreground">Live</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Records</p>
              <p className="text-2xl font-bold text-foreground">12,458</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Processing Rate</p>
              <p className="text-2xl font-bold text-foreground">98.5%</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Unique Contacts</p>
              <p className="text-2xl font-bold text-foreground">3,247</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Locations</p>
              <p className="text-2xl font-bold text-foreground">156</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RealTimeChart
          type="line"
          title="Call Activity (Last 24 Hours)"
          dataUrl="/api/analytics/call-activity"
          refreshInterval={5000}
          height={300}
        />
        <RealTimeChart
          type="bar"
          title="Top Locations"
          dataUrl="/api/analytics/top-locations"
          refreshInterval={10000}
          height={300}
        />
      </div>

      {/* Network Graph */}
      <NetworkGraph
        title="Communication Network"
        dataUrl="/api/analytics/network-graph"
        refreshInterval={15000}
        height={400}
      />

      {/* Data Table */}
      <RealTimeTable
        title="Recent Call Records"
        dataUrl="/api/analytics/recent-calls"
        columns={tableColumns}
        refreshInterval={10000}
        pageSize={25}
        exportable={true}
      />
    </div>
  )
}
