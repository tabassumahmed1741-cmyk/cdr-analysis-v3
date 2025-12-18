"use client"

import type React from "react"

import { useState } from "react"
import { getLocation, OPERATORS, validateInteger, MNC_RANGES, LAC_RANGES, CID_RANGES } from "@/lib/unwired-labs"

interface SingleCellQueryProps {
  onAddResult?: (result: any) => void
}

export default function SingleCellQuery({ onAddResult }: SingleCellQueryProps) {
  const [radio, setRadio] = useState("gsm")
  const [mnc, setMnc] = useState("1")
  const [lac, setLac] = useState("")
  const [cid, setCid] = useState("")
  const [addressType, setAddressType] = useState("1")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const mncNum = validateInteger(mnc, MNC_RANGES[radio][0], MNC_RANGES[radio][1])
    const lacNum = validateInteger(lac, LAC_RANGES[radio][0], LAC_RANGES[radio][1])
    const cidNum = validateInteger(cid, CID_RANGES[radio][0], CID_RANGES[radio][1])

    if (mncNum === null || lacNum === null || cidNum === null) {
      setError("Invalid parameters for selected network type")
      setLoading(false)
      return
    }

    try {
      const location = await getLocation(mncNum, lacNum, cidNum, radio, Number.parseInt(addressType))
      const queryResult = {
        operator: OPERATORS[mncNum as keyof typeof OPERATORS] || mncNum,
        radio,
        mnc: mncNum,
        lac: lacNum,
        cid: cidNum,
        ...location,
        timestamp: new Date().toISOString(),
      }
      setResult(queryResult)
      onAddResult?.(queryResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">Single Cell Query</h2>
        <p className="text-muted-foreground mb-6">Query geolocation for a single cell tower using network parameters</p>

        <form onSubmit={handleQuery} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Network Type</label>
              <select
                value={radio}
                onChange={(e) => setRadio(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="gsm">GSM</option>
                <option value="cdma">CDMA</option>
                <option value="umts">UMTS</option>
                <option value="lte">LTE</option>
                <option value="nbiot">NB-IoT</option>
                <option value="nr">5G NR</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Operator (MNC)</label>
              <select
                value={mnc}
                onChange={(e) => setMnc(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {Object.entries(OPERATORS).map(([key, name]) => (
                  <option key={key} value={key}>
                    {key} - {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">LAC (Location Area Code)</label>
              <input
                type="number"
                value={lac}
                onChange={(e) => setLac(e.target.value)}
                placeholder={`0 - ${LAC_RANGES[radio][1]}`}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">CID (Cell ID)</label>
              <input
                type="number"
                value={cid}
                onChange={(e) => setCid(e.target.value)}
                placeholder={`0 - ${CID_RANGES[radio][1]}`}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Address Format</label>
              <select
                value={addressType}
                onChange={(e) => setAddressType(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="1">Full Address</option>
                <option value="2">Address Components</option>
                <option value="0">No Address</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded text-destructive text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Querying..." : "Query Location"}
          </button>
        </form>
      </div>

      {result && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Query Result</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Operator</p>
                <p className="font-semibold text-foreground">{result.operator}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Network Type</p>
                <p className="font-semibold text-foreground">{result.radio.toUpperCase()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">LAC</p>
                <p className="font-semibold text-foreground">{result.lac}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CID</p>
                <p className="font-semibold text-foreground">{result.cid}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Latitude</p>
                <p className="font-semibold text-foreground">{result.lat?.toFixed(6) || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Longitude</p>
                <p className="font-semibold text-foreground">{result.lon?.toFixed(6) || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Accuracy (meters)</p>
                <p className="font-semibold text-foreground">{result.accuracy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-semibold text-foreground text-sm">{result.address}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
