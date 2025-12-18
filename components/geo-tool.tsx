"use client"

import { useState } from "react"
import { Radio, Wifi, Layers, Search, Loader2, MapPinned, Navigation } from "lucide-react"
import dynamic from "next/dynamic"

// Dynamic import for Leaflet map to avoid SSR issues
const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] bg-muted rounded-lg flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
    </div>
  ),
})

type LocationMode = "cellular" | "wifi" | "mixed"
type NetworkType = "gsm" | "cdma" | "umts" | "lte" | "nbiot" | "nr"

interface CellularData {
  radio: NetworkType
  mcc: string
  mnc: string
  lac: string
  cid: string
}

interface WifiData {
  bssid: string
  channel?: string
  frequency?: string
  signal?: string
}

interface LocationResult {
  lat: number
  lon: number
  accuracy: number
  address?: string
  status: string
}

const OPERATORS = [
  { mnc: "1", name: "Grameenphone" },
  { mnc: "2", name: "Robi-Airtel" },
  { mnc: "3", name: "Banglalink" },
  { mnc: "4", name: "Teletalk" },
]

const NETWORK_TYPES: { value: NetworkType; label: string }[] = [
  { value: "gsm", label: "GSM (2G)" },
  { value: "cdma", label: "CDMA" },
  { value: "umts", label: "UMTS (3G)" },
  { value: "lte", label: "LTE (4G)" },
  { value: "nbiot", label: "NB-IoT" },
  { value: "nr", label: "5G NR" },
]

// UnwiredLabs API Token
const API_TOKEN = "pk.76c81225ee175fc65fd90933e818c36c"

export default function GeoTool() {
  const [mode, setMode] = useState<LocationMode>("cellular")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<LocationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [includeAddress, setIncludeAddress] = useState(true)

  // Cellular state
  const [cellularData, setCellularData] = useState<CellularData>({
    radio: "lte",
    mcc: "470",
    mnc: "1",
    lac: "",
    cid: "",
  })

  // WiFi state
  const [wifiList, setWifiList] = useState<WifiData[]>([{ bssid: "", channel: "", frequency: "", signal: "" }])

  const addWifi = () => {
    setWifiList([...wifiList, { bssid: "", channel: "", frequency: "", signal: "" }])
  }

  const removeWifi = (index: number) => {
    setWifiList(wifiList.filter((_, i) => i !== index))
  }

  const updateWifi = (index: number, field: keyof WifiData, value: string) => {
    const updated = [...wifiList]
    updated[index] = { ...updated[index], [field]: value }
    setWifiList(updated)
  }

  const locate = async () => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      // Build request body based on mode
      const body: Record<string, unknown> = {
        token: API_TOKEN,
        address: includeAddress ? 1 : 0,
      }

      if (mode === "cellular" || mode === "mixed") {
        if (cellularData.lac && cellularData.cid) {
          body.radio = cellularData.radio
          body.mcc = Number.parseInt(cellularData.mcc, 10)
          body.mnc = Number.parseInt(cellularData.mnc, 10)
          body.cells = [
            {
              lac: Number.parseInt(cellularData.lac, 10),
              cid: Number.parseInt(cellularData.cid, 10),
            },
          ]
        }
      }

      if (mode === "wifi" || mode === "mixed") {
        const validWifi = wifiList.filter((w) => w.bssid.trim())
        if (validWifi.length > 0) {
          body.wifi = validWifi.map((w) => ({
            bssid: w.bssid.trim(),
            ...(w.channel && { channel: Number.parseInt(w.channel, 10) }),
            ...(w.frequency && { frequency: Number.parseInt(w.frequency, 10) }),
            ...(w.signal && { signal: Number.parseInt(w.signal, 10) }),
          }))
        }
      }

      // Check if we have enough data
      if (!body.cells && !body.wifi) {
        throw new Error("Please provide at least cellular or WiFi data")
      }

      const response = await fetch("https://us1.unwiredlabs.com/v2/process.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (data.status === "ok") {
        setResult({
          lat: data.lat,
          lon: data.lon,
          accuracy: data.accuracy,
          address: data.address,
          status: "success",
        })
      } else {
        throw new Error(data.message || "Location lookup failed")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">RFT GEO Tool</h2>
        <p className="text-muted-foreground">Advanced Location Finder using Cellular & WiFi data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-6">
          {/* Mode Selection */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-card-foreground mb-4">Location Detection Mode</h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "cellular", icon: Radio, label: "Cellular" },
                { id: "wifi", icon: Wifi, label: "WiFi" },
                { id: "mixed", icon: Layers, label: "Mixed" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as LocationMode)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition ${
                    mode === m.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:border-primary/50"
                  }`}
                >
                  <m.icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cellular Input */}
          {(mode === "cellular" || mode === "mixed") && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Radio className="w-5 h-5 text-primary" />
                Cellular Data
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Network Type</label>
                    <select
                      value={cellularData.radio}
                      onChange={(e) => setCellularData({ ...cellularData, radio: e.target.value as NetworkType })}
                      className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {NETWORK_TYPES.map((n) => (
                        <option key={n.value} value={n.value}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Operator (MNC)</label>
                    <select
                      value={cellularData.mnc}
                      onChange={(e) => setCellularData({ ...cellularData, mnc: e.target.value })}
                      className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {OPERATORS.map((op) => (
                        <option key={op.mnc} value={op.mnc}>
                          {op.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">MCC (Country)</label>
                    <input
                      type="text"
                      value={cellularData.mcc}
                      readOnly
                      className="w-full px-3 py-2 bg-muted border border-input rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">LAC/TAC</label>
                    <input
                      type="text"
                      value={cellularData.lac}
                      onChange={(e) => setCellularData({ ...cellularData, lac: e.target.value })}
                      placeholder="e.g., 12345"
                      className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Cell ID</label>
                  <input
                    type="text"
                    value={cellularData.cid}
                    onChange={(e) => setCellularData({ ...cellularData, cid: e.target.value })}
                    placeholder="e.g., 67890"
                    className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {/* WiFi Input */}
          {(mode === "wifi" || mode === "mixed") && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Wifi className="w-5 h-5 text-primary" />
                WiFi Access Points
              </h3>
              <div className="space-y-4">
                {wifiList.map((wifi, index) => (
                  <div key={index} className="p-4 bg-muted/30 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">AP #{index + 1}</span>
                      {wifiList.length > 1 && (
                        <button onClick={() => removeWifi(index)} className="text-xs text-destructive hover:underline">
                          Remove
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">BSSID (MAC Address)</label>
                      <input
                        type="text"
                        value={wifi.bssid}
                        onChange={(e) => updateWifi(index, "bssid", e.target.value)}
                        placeholder="00:17:c5:cd:ca:aa"
                        className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Channel</label>
                        <input
                          type="text"
                          value={wifi.channel}
                          onChange={(e) => updateWifi(index, "channel", e.target.value)}
                          placeholder="6"
                          className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Frequency</label>
                        <input
                          type="text"
                          value={wifi.frequency}
                          onChange={(e) => updateWifi(index, "frequency", e.target.value)}
                          placeholder="2412"
                          className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1">Signal (dBm)</label>
                        <input
                          type="text"
                          value={wifi.signal}
                          onChange={(e) => updateWifi(index, "signal", e.target.value)}
                          placeholder="-65"
                          className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  onClick={addWifi}
                  className="w-full py-2 border border-dashed border-border rounded-lg text-sm text-muted-foreground hover:border-primary hover:text-primary transition"
                >
                  + Add WiFi Access Point
                </button>
              </div>
            </div>
          )}

          {/* Options & Locate Button */}
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAddress}
                  onChange={(e) => setIncludeAddress(e.target.checked)}
                  className="w-4 h-4 rounded border-input"
                />
                Include Address Information
              </label>
            </div>
            <button
              onClick={locate}
              disabled={isLoading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Locating...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Locate
                </>
              )}
            </button>
            {error && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          {/* Map */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-card-foreground flex items-center gap-2">
                <MapPinned className="w-5 h-5 text-primary" />
                Location Map
              </h3>
            </div>
            <LocationMap result={result} />
          </div>

          {/* Result Details */}
          {result && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-accent" />
                Location Details
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-xs text-muted-foreground">Latitude</p>
                    <p className="text-lg font-mono font-semibold text-foreground">{result.lat.toFixed(6)}</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-xs text-muted-foreground">Longitude</p>
                    <p className="text-lg font-mono font-semibold text-foreground">{result.lon.toFixed(6)}</p>
                  </div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-xs text-muted-foreground">Accuracy</p>
                  <p className="text-lg font-semibold text-foreground">{result.accuracy} meters</p>
                </div>
                {result.address && (
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-xs text-muted-foreground">Address</p>
                    <p className="text-sm text-foreground">{result.address}</p>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <a
                    href={`https://www.google.com/maps?q=${result.lat},${result.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 text-center bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
