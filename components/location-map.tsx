"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"

interface LocationResult {
  lat: number
  lon: number
  accuracy: number
  address?: string
  status: string
}

interface LocationMapProps {
  result: LocationResult | null
}

export default function LocationMap({ result }: LocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const circleRef = useRef<L.Circle | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Initialize map if not already done
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current, {
        center: [23.8103, 90.4125], // Default: Dhaka, Bangladesh
        zoom: 10,
        zoomControl: true,
      })

      // Add satellite tile layer
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri",
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)

      // Add labels layer on top
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)
    }

    // Update marker and circle if result exists
    if (result && mapInstanceRef.current) {
      const { lat, lon, accuracy, address } = result

      // Remove existing marker and circle
      if (markerRef.current) {
        mapInstanceRef.current.removeLayer(markerRef.current)
      }
      if (circleRef.current) {
        mapInstanceRef.current.removeLayer(circleRef.current)
      }

      // Create custom icon
      const icon = L.divIcon({
        className: "custom-marker",
        html: `<div style="background: #3b82f6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })

      // Add marker
      markerRef.current = L.marker([lat, lon], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="text-align: center; min-width: 150px;">
            <strong>Location Found</strong><br/>
            <span style="font-family: monospace;">${lat.toFixed(6)}, ${lon.toFixed(6)}</span><br/>
            <span style="font-size: 11px; color: #666;">Accuracy: ${accuracy}m</span>
            ${address ? `<br/><span style="font-size: 11px;">${address}</span>` : ""}
          </div>
        `)
        .openPopup()

      // Add accuracy circle
      circleRef.current = L.circle([lat, lon], {
        radius: accuracy,
        color: "#3b82f6",
        fillColor: "#3b82f6",
        fillOpacity: 0.15,
        weight: 2,
      }).addTo(mapInstanceRef.current)

      // Fit bounds to show the circle
      mapInstanceRef.current.fitBounds(circleRef.current.getBounds(), { padding: [50, 50] })
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [result])

  return <div ref={mapRef} className="h-[400px] w-full" style={{ zIndex: 1 }} />
}
