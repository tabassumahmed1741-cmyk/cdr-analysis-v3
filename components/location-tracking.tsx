"use client"

import type React from "react"

import { useState, useMemo, useEffect } from "react"
import {
  MapPin,
  Sun,
  Sunset,
  Moon,
  Sunrise,
  Navigation,
  Download,
  Search,
  ArrowUpDown,
  Clock,
  Calendar,
  TrendingUp,
  Eye,
} from "lucide-react"
import * as XLSX from "xlsx"
import dynamic from "next/dynamic"

// Dynamically import the map component to avoid SSR issues
const LocationTrackingMap = dynamic(() => import("./location-tracking-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] bg-muted/30 rounded-xl flex items-center justify-center">
      <div className="text-muted-foreground">Loading map...</div>
    </div>
  ),
})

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

interface LocationAnalysis {
  locationKey: string
  lac: string
  cellId: string
  locationName: string
  totalVisits: number
  totalDuration: number
  firstVisit: string
  lastVisit: string
  morningCalls: number
  afternoonCalls: number
  eveningCalls: number
  nightCalls: number
  coordinates?: { lat: number; lon: number }
}

interface TimeOfDayAnalysis {
  period: string
  icon: React.ElementType
  calls: number
  duration: number
  color: string
  bgColor: string
  timeRange: string
}

interface LocationTrackingProps {
  records: CDRRecord[]
}

// Time period classification
const getTimePeriod = (time: string): "morning" | "afternoon" | "evening" | "night" => {
  const hour = Number.parseInt(time?.split(":")[0] || "0", 10)
  if (hour >= 6 && hour < 12) return "morning"
  if (hour >= 12 && hour < 18) return "afternoon"
  if (hour >= 18 && hour < 22) return "evening"
  return "night"
}

const TIME_PERIODS = [
  {
    id: "morning",
    label: "Morning",
    icon: Sunrise,
    timeRange: "06:00 - 11:59",
    color: "text-amber-500",
    bgColor: "bg-amber-500",
  },
  {
    id: "afternoon",
    label: "Afternoon",
    icon: Sun,
    timeRange: "12:00 - 17:59",
    color: "text-orange-500",
    bgColor: "bg-orange-500",
  },
  {
    id: "evening",
    label: "Evening",
    icon: Sunset,
    timeRange: "18:00 - 21:59",
    color: "text-purple-500",
    bgColor: "bg-purple-500",
  },
  {
    id: "night",
    label: "Night",
    icon: Moon,
    timeRange: "22:00 - 05:59",
    color: "text-indigo-500",
    bgColor: "bg-indigo-500",
  },
]

export default function LocationTracking({ records }: LocationTrackingProps) {
  const [activeView, setActiveView] = useState<"overview" | "top50" | "map" | "timeline">("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: keyof LocationAnalysis; direction: "asc" | "desc" }>({
    key: "totalVisits",
    direction: "desc",
  })
  const [isLoadingGeo, setIsLoadingGeo] = useState(false)
  const [locationData, setLocationData] = useState<LocationAnalysis[]>([])
  const [geoEnrichedData, setGeoEnrichedData] = useState<LocationAnalysis[]>([])

  // Analyze location data
  const analysisResult = useMemo(() => {
    const locationMap = new Map<string, LocationAnalysis>()
    let totalMorning = 0,
      totalAfternoon = 0,
      totalEvening = 0,
      totalNight = 0
    let totalMorningDuration = 0,
      totalAfternoonDuration = 0,
      totalEveningDuration = 0,
      totalNightDuration = 0

    records.forEach((record) => {
      // Only process records with LAC and Cell ID
      if (!record.lac || !record.cellId) return

      const locationKey = `${record.lac}-${record.cellId}`
      const timePeriod = getTimePeriod(record.callTime)
      const callDateTime = `${record.callDate} ${record.callTime}`

      // Update time period totals
      switch (timePeriod) {
        case "morning":
          totalMorning++
          totalMorningDuration += record.duration
          break
        case "afternoon":
          totalAfternoon++
          totalAfternoonDuration += record.duration
          break
        case "evening":
          totalEvening++
          totalEveningDuration += record.duration
          break
        case "night":
          totalNight++
          totalNightDuration += record.duration
          break
      }

      const existing = locationMap.get(locationKey)
      if (existing) {
        existing.totalVisits++
        existing.totalDuration += record.duration
        if (callDateTime < existing.firstVisit) existing.firstVisit = callDateTime
        if (callDateTime > existing.lastVisit) existing.lastVisit = callDateTime
        if (timePeriod === "morning") existing.morningCalls++
        if (timePeriod === "afternoon") existing.afternoonCalls++
        if (timePeriod === "evening") existing.eveningCalls++
        if (timePeriod === "night") existing.nightCalls++
      } else {
        locationMap.set(locationKey, {
          locationKey,
          lac: record.lac,
          cellId: record.cellId,
          locationName: record.location || `LAC ${record.lac}, Cell ${record.cellId}`,
          totalVisits: 1,
          totalDuration: record.duration,
          firstVisit: callDateTime,
          lastVisit: callDateTime,
          morningCalls: timePeriod === "morning" ? 1 : 0,
          afternoonCalls: timePeriod === "afternoon" ? 1 : 0,
          eveningCalls: timePeriod === "evening" ? 1 : 0,
          nightCalls: timePeriod === "night" ? 1 : 0,
        })
      }
    })

    const locations = Array.from(locationMap.values())
    const top50 = [...locations].sort((a, b) => b.totalVisits - a.totalVisits).slice(0, 50)

    const timeOfDayAnalysis: TimeOfDayAnalysis[] = [
      {
        period: "Morning",
        icon: Sunrise,
        calls: totalMorning,
        duration: totalMorningDuration,
        color: "text-amber-500",
        bgColor: "bg-amber-500",
        timeRange: "06:00 - 11:59",
      },
      {
        period: "Afternoon",
        icon: Sun,
        calls: totalAfternoon,
        duration: totalAfternoonDuration,
        color: "text-orange-500",
        bgColor: "bg-orange-500",
        timeRange: "12:00 - 17:59",
      },
      {
        period: "Evening",
        icon: Sunset,
        calls: totalEvening,
        duration: totalEveningDuration,
        color: "text-purple-500",
        bgColor: "bg-purple-500",
        timeRange: "18:00 - 21:59",
      },
      {
        period: "Night",
        icon: Moon,
        calls: totalNight,
        duration: totalNightDuration,
        color: "text-indigo-500",
        bgColor: "bg-indigo-500",
        timeRange: "22:00 - 05:59",
      },
    ]

    return {
      locations,
      top50,
      timeOfDayAnalysis,
      uniqueLocations: locations.length,
      totalRecordsWithLocation: records.filter((r) => r.lac && r.cellId).length,
    }
  }, [records])

  // Set initial location data
  useEffect(() => {
    setLocationData(analysisResult.top50)
  }, [analysisResult.top50])

  // Fetch geolocation for top locations
  const fetchGeolocation = async () => {
    setIsLoadingGeo(true)
    try {
      const enrichedLocations = await Promise.all(
        analysisResult.top50.slice(0, 20).map(async (loc) => {
          try {
            const response = await fetch("/api/geolocation/query", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                radio: "gsm",
                mcc: 470,
                mnc: 1,
                lac: Number.parseInt(loc.lac),
                cid: Number.parseInt(loc.cellId),
              }),
            })
            const data = await response.json()
            if (data.status === "ok" && data.lat && data.lon) {
              return { ...loc, coordinates: { lat: data.lat, lon: data.lon } }
            }
          } catch (e) {
            console.error("Geo lookup failed for", loc.locationKey)
          }
          return loc
        }),
      )
      setGeoEnrichedData(enrichedLocations.filter((loc) => loc.coordinates) as LocationAnalysis[])
    } catch (error) {
      console.error("Geolocation fetch error:", error)
    } finally {
      setIsLoadingGeo(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleSort = (key: keyof LocationAnalysis) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }))
  }

  const sortedLocations = useMemo(() => {
    return [...analysisResult.top50].sort((a, b) => {
      const aVal = a[sortConfig.key]
      const bVal = b[sortConfig.key]
      const modifier = sortConfig.direction === "asc" ? 1 : -1
      if (typeof aVal === "number" && typeof bVal === "number") {
        return (aVal - bVal) * modifier
      }
      return String(aVal).localeCompare(String(bVal)) * modifier
    })
  }, [analysisResult.top50, sortConfig])

  const filteredLocations = sortedLocations.filter(
    (loc) =>
      loc.locationKey.includes(searchTerm) ||
      loc.locationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loc.lac.includes(searchTerm) ||
      loc.cellId.includes(searchTerm),
  )

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      analysisResult.top50.map((loc, idx) => ({
        Rank: idx + 1,
        LAC: loc.lac,
        "Cell ID": loc.cellId,
        Location: loc.locationName,
        "Total Visits": loc.totalVisits,
        "Total Duration": formatDuration(loc.totalDuration),
        "Morning Calls": loc.morningCalls,
        "Afternoon Calls": loc.afternoonCalls,
        "Evening Calls": loc.eveningCalls,
        "Night Calls": loc.nightCalls,
        "First Visit": loc.firstVisit,
        "Last Visit": loc.lastVisit,
      })),
    )
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Location_Tracking")
    XLSX.writeFile(wb, "Location_Tracking_Analysis.xlsx")
  }

  // Check if we have location data
  if (analysisResult.totalRecordsWithLocation === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
          <MapPin className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Location Data Available</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          The uploaded CDR file does not contain LAC (Location Area Code) and Cell ID information required for location
          tracking analysis.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Navigation className="w-5 h-5 text-primary" />
            Location Tracking Analysis
          </h3>
          <p className="text-sm text-muted-foreground">
            BTS-based location movement patterns across {analysisResult.uniqueLocations} unique locations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchGeolocation}
            disabled={isLoadingGeo}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition text-sm disabled:opacity-50"
          >
            <MapPin className="w-4 h-4" />
            {isLoadingGeo ? "Loading..." : "Fetch Coordinates"}
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-2">
        {[
          { id: "overview", label: "Time of Day Analysis", icon: Clock },
          { id: "top50", label: "Top 50 Locations", icon: TrendingUp },
          { id: "map", label: "Location Map", icon: MapPin },
          { id: "timeline", label: "Visit Timeline", icon: Calendar },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id as typeof activeView)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
              activeView === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Time of Day Analysis Overview */}
      {activeView === "overview" && (
        <div className="space-y-6">
          {/* Time Period Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {analysisResult.timeOfDayAnalysis.map((period) => (
              <div key={period.period} className="bg-card rounded-xl border border-border p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 ${period.bgColor}/10 rounded-lg flex items-center justify-center`}>
                    <period.icon className={`w-5 h-5 ${period.color}`} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground">{period.period}</h4>
                    <p className="text-xs text-muted-foreground">{period.timeRange}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Calls</span>
                    <span className="font-bold text-foreground">{period.calls.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="font-mono text-sm text-foreground">{formatDuration(period.duration)}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 mt-2">
                    <div
                      className={`h-full ${period.bgColor} rounded-full`}
                      style={{
                        width: `${Math.max(5, (period.calls / Math.max(...analysisResult.timeOfDayAnalysis.map((p) => p.calls))) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Unique Locations</p>
                  <p className="text-2xl font-bold text-card-foreground">{analysisResult.uniqueLocations}</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Records with Location</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {analysisResult.totalRecordsWithLocation.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Top Location Visits</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {analysisResult.top50[0]?.totalVisits.toLocaleString() || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Most Active Time Insight */}
          <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-xl border border-primary/20 p-6">
            <h4 className="font-semibold text-foreground mb-2">Activity Pattern Insight</h4>
            {(() => {
              const mostActive = analysisResult.timeOfDayAnalysis.reduce((prev, current) =>
                current.calls > prev.calls ? current : prev,
              )
              return (
                <p className="text-muted-foreground">
                  The device shows highest activity during{" "}
                  <span className="font-semibold text-foreground">{mostActive.period}</span> ({mostActive.timeRange})
                  with <span className="font-semibold text-foreground">{mostActive.calls.toLocaleString()}</span> calls
                  and total duration of{" "}
                  <span className="font-mono text-foreground">{formatDuration(mostActive.duration)}</span>.
                </p>
              )
            })()}
          </div>
        </div>
      )}

      {/* Top 50 Locations Table */}
      {activeView === "top50" && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-semibold text-card-foreground">Top 50 BTS Locations</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search location..."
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Rank
                  </th>
                  {[
                    { key: "lac", label: "LAC" },
                    { key: "cellId", label: "Cell ID" },
                    { key: "totalVisits", label: "Visits" },
                    { key: "totalDuration", label: "Duration" },
                    { key: "morningCalls", label: "Morning" },
                    { key: "afternoonCalls", label: "Afternoon" },
                    { key: "eveningCalls", label: "Evening" },
                    { key: "nightCalls", label: "Night" },
                    { key: "lastVisit", label: "Last Visit" },
                  ].map((col) => (
                    <th
                      key={col.key}
                      className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:bg-muted/80 transition"
                      onClick={() => handleSort(col.key as keyof LocationAnalysis)}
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
                {filteredLocations.map((loc, idx) => (
                  <tr key={loc.locationKey} className="hover:bg-muted/30 transition">
                    <td className="px-4 py-3 text-sm font-bold text-primary">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{loc.lac}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{loc.cellId}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-foreground">{loc.totalVisits}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{formatDuration(loc.totalDuration)}</td>
                    <td className="px-4 py-3 text-sm text-amber-600">{loc.morningCalls}</td>
                    <td className="px-4 py-3 text-sm text-orange-600">{loc.afternoonCalls}</td>
                    <td className="px-4 py-3 text-sm text-purple-600">{loc.eveningCalls}</td>
                    <td className="px-4 py-3 text-sm text-indigo-600">{loc.nightCalls}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{loc.lastVisit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border text-sm text-muted-foreground">
            Showing {filteredLocations.length} of {analysisResult.top50.length} top locations
          </div>
        </div>
      )}

      {/* Location Map */}
      {activeView === "map" && (
        <div className="space-y-4">
          {geoEnrichedData.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Fetch Coordinates First</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-4">
                Click the "Fetch Coordinates" button above to retrieve GPS coordinates for the top BTS locations using
                the geolocation API.
              </p>
              <button
                onClick={fetchGeolocation}
                disabled={isLoadingGeo}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50"
              >
                <MapPin className="w-5 h-5" />
                {isLoadingGeo ? "Loading Coordinates..." : "Fetch Coordinates Now"}
              </button>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-card-foreground">Location Cluster & Route Pattern</h3>
                <p className="text-sm text-muted-foreground">
                  Showing {geoEnrichedData.length} locations with coordinates. Markers sized by visit frequency.
                </p>
              </div>
              <LocationTrackingMap locations={geoEnrichedData} />
            </div>
          )}
        </div>
      )}

      {/* Visit Timeline */}
      {activeView === "timeline" && (
        <div className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-card-foreground mb-4">Location Visit Timeline</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {analysisResult.top50.slice(0, 20).map((loc, idx) => (
                <div
                  key={loc.locationKey}
                  className="flex items-start gap-4 p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition"
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-foreground">
                        LAC {loc.lac}, Cell {loc.cellId}
                      </span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                        {loc.totalVisits} visits
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        First: {loc.firstVisit}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Last: {loc.lastVisit}
                      </span>
                    </div>
                    <div className="flex gap-3 mt-2">
                      <span className="text-xs text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">
                        <Sunrise className="w-3 h-3 inline mr-1" />
                        {loc.morningCalls}
                      </span>
                      <span className="text-xs text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded">
                        <Sun className="w-3 h-3 inline mr-1" />
                        {loc.afternoonCalls}
                      </span>
                      <span className="text-xs text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded">
                        <Sunset className="w-3 h-3 inline mr-1" />
                        {loc.eveningCalls}
                      </span>
                      <span className="text-xs text-indigo-600 bg-indigo-500/10 px-2 py-0.5 rounded">
                        <Moon className="w-3 h-3 inline mr-1" />
                        {loc.nightCalls}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm text-foreground">{formatDuration(loc.totalDuration)}</p>
                    <p className="text-xs text-muted-foreground">total duration</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
