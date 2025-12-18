"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"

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

interface LocationTrackingMapProps {
  locations: LocationAnalysis[]
}

export default function LocationTrackingMap({ locations }: LocationTrackingMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current || locations.length === 0) return

    // Clean up existing map
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
    }

    // Filter locations with coordinates
    const locationsWithCoords = locations.filter((loc) => loc.coordinates)
    if (locationsWithCoords.length === 0) return

    // Calculate center point
    const avgLat =
      locationsWithCoords.reduce((sum, loc) => sum + (loc.coordinates?.lat || 0), 0) / locationsWithCoords.length
    const avgLon =
      locationsWithCoords.reduce((sum, loc) => sum + (loc.coordinates?.lon || 0), 0) / locationsWithCoords.length

    // Initialize map
    mapInstanceRef.current = L.map(mapRef.current, {
      center: [avgLat, avgLon],
      zoom: 12,
      zoomControl: true,
    })

    // Add satellite tile layer
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Tiles &copy; Esri",
      maxZoom: 19,
    }).addTo(mapInstanceRef.current)

    // Add labels layer
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(mapInstanceRef.current)

    // Calculate max visits for scaling
    const maxVisits = Math.max(...locationsWithCoords.map((loc) => loc.totalVisits))

    // Add markers for each location
    const markers: L.CircleMarker[] = []
    locationsWithCoords.forEach((loc, index) => {
      if (!loc.coordinates) return

      // Scale marker size based on visits (min 8, max 25)
      const radius = 8 + (loc.totalVisits / maxVisits) * 17

      // Color based on ranking
      const colors = [
        "#ef4444",
        "#f97316",
        "#f59e0b",
        "#84cc16",
        "#22c55e",
        "#14b8a6",
        "#06b6d4",
        "#3b82f6",
        "#8b5cf6",
        "#ec4899",
      ]
      const color = colors[Math.min(index, colors.length - 1)]

      const marker = L.circleMarker([loc.coordinates.lat, loc.coordinates.lon], {
        radius,
        fillColor: color,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      }).addTo(mapInstanceRef.current!)

      // Add popup with location info
      marker.bindPopup(`
        <div style="min-width: 200px; font-family: system-ui;">
          <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px; color: ${color};">
            #${index + 1} - LAC ${loc.lac}, Cell ${loc.cellId}
          </div>
          <div style="display: grid; gap: 4px; font-size: 12px;">
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #666;">Total Visits:</span>
              <span style="font-weight: 600;">${loc.totalVisits}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #666;">Coordinates:</span>
              <span style="font-family: monospace; font-size: 10px;">${loc.coordinates.lat.toFixed(5)}, ${loc.coordinates.lon.toFixed(5)}</span>
            </div>
            <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #eee;">
              <div style="display: flex; gap: 8px; justify-content: center;">
                <span style="color: #f59e0b;">☀ ${loc.morningCalls}</span>
                <span style="color: #f97316;">🌤 ${loc.afternoonCalls}</span>
                <span style="color: #8b5cf6;">🌅 ${loc.eveningCalls}</span>
                <span style="color: #6366f1;">🌙 ${loc.nightCalls}</span>
              </div>
            </div>
            <div style="margin-top: 4px; font-size: 10px; color: #888;">
              Last visit: ${loc.lastVisit}
            </div>
          </div>
        </div>
      `)

      // Add rank label
      L.marker([loc.coordinates.lat, loc.coordinates.lon], {
        icon: L.divIcon({
          className: "location-rank-label",
          html: `<div style="
            background: ${color};
            color: white;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: bold;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            transform: translate(-10px, -30px);
          ">${index + 1}</div>`,
          iconSize: [20, 20],
        }),
      }).addTo(mapInstanceRef.current!)

      markers.push(marker)
    })

    // Draw route lines connecting locations in order of ranking
    if (locationsWithCoords.length > 1) {
      const routeCoords = locationsWithCoords
        .filter((loc) => loc.coordinates)
        .map((loc) => [loc.coordinates!.lat, loc.coordinates!.lon] as [number, number])

      L.polyline(routeCoords, {
        color: "#3b82f6",
        weight: 2,
        opacity: 0.6,
        dashArray: "5, 10",
      }).addTo(mapInstanceRef.current)
    }

    // Fit bounds to show all markers
    if (markers.length > 0) {
      const group = L.featureGroup(markers)
      mapInstanceRef.current.fitBounds(group.getBounds(), { padding: [50, 50] })
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [locations])

  return <div ref={mapRef} className="h-[500px] w-full" style={{ zIndex: 1 }} />
}
