"use client"

import { useState, useEffect } from "react"
import { X, Check, AlertCircle, RefreshCw, Settings2 } from "lucide-react"

interface ColumnMappingDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (mapping: ColumnMapping) => void
  headers: string[]
  sampleData: (string | number)[][]
}

export interface ColumnMapping {
  bParty: number
  date: number
  time: number
  duration: number
  callType: number
  imei: number
  lac: number
  cellId: number
  location: number
  dateTimeFormat: string
  dateTimeCombined: boolean
}

const REQUIRED_COLUMNS = ["bParty", "date", "duration"]
const OPTIONAL_COLUMNS = ["time", "callType", "imei", "lac", "cellId", "location"]

const COLUMN_LABELS: Record<string, string> = {
  bParty: "B-Party Number",
  date: "Date",
  time: "Time",
  duration: "Duration",
  callType: "Call Type",
  imei: "IMEI",
  lac: "LAC",
  cellId: "Cell ID",
  location: "Location/Address",
}

const DATE_FORMATS = [
  { value: "auto", label: "Auto Detect" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/12/2024)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2024)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2024-12-31)" },
  { value: "DD-MM-YYYY", label: "DD-MM-YYYY (31-12-2024)" },
  { value: "DD.MM.YYYY", label: "DD.MM.YYYY (31.12.2024)" },
  { value: "YYYY/MM/DD", label: "YYYY/MM/DD (2024/12/31)" },
  { value: "DD MMM YYYY", label: "DD MMM YYYY (31 Dec 2024)" },
  { value: "MMM DD, YYYY", label: "MMM DD, YYYY (Dec 31, 2024)" },
  { value: "YYYYMMDD", label: "YYYYMMDD (20241231)" },
]

const TIME_FORMATS = [
  { value: "auto", label: "Auto Detect" },
  { value: "HH:mm:ss", label: "HH:mm:ss (14:30:45)" },
  { value: "HH:mm", label: "HH:mm (14:30)" },
  { value: "hh:mm:ss A", label: "hh:mm:ss AM/PM (02:30:45 PM)" },
  { value: "hh:mm A", label: "hh:mm AM/PM (02:30 PM)" },
  { value: "HHmmss", label: "HHmmss (143045)" },
]

export default function ColumnMappingDialog({
  isOpen,
  onClose,
  onConfirm,
  headers,
  sampleData,
}: ColumnMappingDialogProps) {
  const [mapping, setMapping] = useState<ColumnMapping>({
    bParty: -1,
    date: -1,
    time: -1,
    duration: -1,
    callType: -1,
    imei: -1,
    lac: -1,
    cellId: -1,
    location: -1,
    dateTimeFormat: "auto",
    dateTimeCombined: false,
  })
  const [mappingMode, setMappingMode] = useState<"auto" | "manual">("auto")
  const [dateFormat, setDateFormat] = useState("auto")
  const [timeFormat, setTimeFormat] = useState("auto")
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  // Auto-detect column mappings
  useEffect(() => {
    if (headers.length > 0 && mappingMode === "auto") {
      const autoMapping = autoDetectColumns(headers)
      setMapping(autoMapping)
    }
  }, [headers, mappingMode])

  const autoDetectColumns = (hdrs: string[]): ColumnMapping => {
    const findColumn = (patterns: string[]): number => {
      return hdrs.findIndex((h) =>
        patterns.some((p) =>
          String(h)
            .toLowerCase()
            .replace(/[_\s-]/g, "")
            .includes(p.toLowerCase()),
        ),
      )
    }

    return {
      bParty: findColumn([
        "bparty",
        "bnumber",
        "callednumber",
        "called",
        "otherparty",
        "destination",
        "tonum",
        "dialed",
      ]),
      date: findColumn(["date", "calldate", "startdate", "eventdate"]),
      time: findColumn(["time", "calltime", "starttime", "eventtime"]),
      duration: findColumn(["duration", "callduration", "length", "seconds", "talktime"]),
      callType: findColumn(["type", "calltype", "eventtype", "direction", "servicetype"]),
      imei: findColumn(["imei", "deviceid", "equipment"]),
      lac: findColumn(["lac", "locationarea", "areacode"]),
      cellId: findColumn(["cellid", "cell", "ci", "cid", "siteid"]),
      location: findColumn(["location", "address", "site", "tower", "bts"]),
      dateTimeFormat: "auto",
      dateTimeCombined: false,
    }
  }

  const handleMappingChange = (field: keyof ColumnMapping, value: number | string | boolean) => {
    setMapping((prev) => ({ ...prev, [field]: value }))
  }

  const validateMapping = (): boolean => {
    const errors: string[] = []

    if (mapping.bParty < 0) {
      errors.push("B-Party Number column is required")
    }
    if (mapping.date < 0) {
      errors.push("Date column is required")
    }
    if (mapping.duration < 0) {
      errors.push("Duration column is required")
    }

    setValidationErrors(errors)
    return errors.length === 0
  }

  const handleConfirm = () => {
    if (validateMapping()) {
      onConfirm({
        ...mapping,
        dateTimeFormat: dateFormat === "auto" ? "auto" : `${dateFormat} ${timeFormat}`.trim(),
      })
    }
  }

  const resetToAuto = () => {
    setMappingMode("auto")
    setMapping(autoDetectColumns(headers))
    setDateFormat("auto")
    setTimeFormat("auto")
    setValidationErrors([])
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-card w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Column Mapping Configuration</h2>
              <p className="text-sm text-muted-foreground">Map your CDR file columns to the required fields</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mode Selection */}
          <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
            <span className="text-sm font-medium text-foreground">Mapping Mode:</span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setMappingMode("auto")
                  resetToAuto()
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  mappingMode === "auto"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                Auto Detect
              </button>
              <button
                onClick={() => setMappingMode("manual")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  mappingMode === "manual"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                Manual Mapping
              </button>
            </div>
            {mappingMode === "manual" && (
              <button
                onClick={resetToAuto}
                className="ml-auto flex items-center gap-1 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition"
              >
                <RefreshCw className="w-4 h-4" />
                Reset to Auto
              </button>
            )}
          </div>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <div className="flex items-center gap-2 text-destructive mb-2">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Validation Errors</span>
              </div>
              <ul className="list-disc list-inside text-sm text-destructive/80 space-y-1">
                {validationErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Column Mapping Grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Required Columns</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {REQUIRED_COLUMNS.map((col) => (
                <div key={col} className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-1">
                    {COLUMN_LABELS[col]}
                    <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={mapping[col as keyof ColumnMapping] as number}
                    onChange={(e) => handleMappingChange(col as keyof ColumnMapping, Number.parseInt(e.target.value))}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
                      (mapping[col as keyof ColumnMapping] as number) < 0 ? "border-destructive" : "border-input"
                    }`}
                  >
                    <option value={-1}>-- Select Column --</option>
                    {headers.map((header, idx) => (
                      <option key={idx} value={idx}>
                        {header} (Col {idx + 1})
                      </option>
                    ))}
                  </select>
                  {/* Sample value preview */}
                  {(mapping[col as keyof ColumnMapping] as number) >= 0 && sampleData[0] && (
                    <div className="text-xs text-muted-foreground truncate">
                      Sample: {String(sampleData[0][mapping[col as keyof ColumnMapping] as number] || "N/A")}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mt-6">Optional Columns</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {OPTIONAL_COLUMNS.map((col) => (
                <div key={col} className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">{COLUMN_LABELS[col]}</label>
                  <select
                    value={mapping[col as keyof ColumnMapping] as number}
                    onChange={(e) => handleMappingChange(col as keyof ColumnMapping, Number.parseInt(e.target.value))}
                    className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value={-1}>-- Not Mapped --</option>
                    {headers.map((header, idx) => (
                      <option key={idx} value={idx}>
                        {header} (Col {idx + 1})
                      </option>
                    ))}
                  </select>
                  {(mapping[col as keyof ColumnMapping] as number) >= 0 && sampleData[0] && (
                    <div className="text-xs text-muted-foreground truncate">
                      Sample: {String(sampleData[0][mapping[col as keyof ColumnMapping] as number] || "N/A")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Date/Time Format Configuration */}
          <div className="space-y-4 p-4 bg-muted/20 rounded-lg border border-border">
            <h3 className="text-sm font-semibold text-foreground">Date & Time Format Settings</h3>

            <div className="flex items-center gap-3 mb-4">
              <input
                type="checkbox"
                id="dateTimeCombined"
                checked={mapping.dateTimeCombined}
                onChange={(e) => handleMappingChange("dateTimeCombined", e.target.checked)}
                className="w-4 h-4 rounded border-input text-primary focus:ring-primary"
              />
              <label htmlFor="dateTimeCombined" className="text-sm text-foreground">
                Date and Time are in a single column
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Date Format</label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {DATE_FORMATS.map((format) => (
                    <option key={format.value} value={format.value}>
                      {format.label}
                    </option>
                  ))}
                </select>
              </div>

              {!mapping.dateTimeCombined && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Time Format</label>
                  <select
                    value={timeFormat}
                    onChange={(e) => setTimeFormat(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {TIME_FORMATS.map((format) => (
                      <option key={format.value} value={format.value}>
                        {format.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Sample Data Preview */}
          {sampleData.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Data Preview (First 5 Rows)</h3>
              <div className="overflow-x-auto border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50">
                    <tr>
                      {headers.map((header, idx) => (
                        <th
                          key={idx}
                          className="px-3 py-2 text-left font-medium text-muted-foreground whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sampleData.slice(0, 5).map((row, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-muted/30">
                        {headers.map((_, colIdx) => (
                          <td key={colIdx} className="px-3 py-2 text-foreground whitespace-nowrap">
                            {String(row[colIdx] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/30">
          <div className="text-sm text-muted-foreground">
            {mapping.bParty >= 0 && mapping.date >= 0 && mapping.duration >= 0 ? (
              <span className="flex items-center gap-1 text-green-600">
                <Check className="w-4 h-4" />
                All required columns mapped
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-600">
                <AlertCircle className="w-4 h-4" />
                Please map all required columns
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Confirm & Process
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
