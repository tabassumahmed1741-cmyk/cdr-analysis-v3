"use client"

import type React from "react"
import { useState, useEffect } from "react"
import {
  Settings,
  Save,
  RotateCcw,
  Monitor,
  Moon,
  Sun,
  Globe,
  Database,
  FileSpreadsheet,
  MapPin,
  Bell,
  Shield,
  Palette,
  Clock,
  HardDrive,
  Trash2,
  Download,
  Upload,
  CheckCircle2,
} from "lucide-react"

// Settings interface
export interface AppSettings {
  // Display Settings
  theme: "light" | "dark" | "system"
  forceDesktopMode: boolean
  sidebarCollapsed: boolean
  compactMode: boolean

  // CDR Analyzer Settings
  cdr: {
    defaultMappingMode: "auto" | "manual"
    defaultDateFormat: string
    defaultTimeFormat: string
    autoParseOnUpload: boolean
    showColumnPreview: boolean
    maxPreviewRows: number
    exportFormat: "xlsx" | "csv" | "json"
    rememberLastMapping: boolean
  }

  // GEO Tool Settings
  geo: {
    defaultMode: "cellular" | "wifi" | "mixed"
    defaultRadioType: string
    defaultMCC: string
    defaultMNC: string
    autoQueryOnInput: boolean
    mapDefaultZoom: number
    mapDefaultStyle: "satellite" | "streets" | "hybrid"
    showAccuracyCircle: boolean
    cacheResults: boolean
  }

  // Location Tracking Settings
  locationTracking: {
    morningStart: number
    morningEnd: number
    afternoonStart: number
    afternoonEnd: number
    eveningStart: number
    eveningEnd: number
    nightStart: number
    nightEnd: number
    defaultTopLocations: number
    showRoutePatterns: boolean
    clusterMarkers: boolean
  }

  // Data & Storage Settings
  storage: {
    autoSaveSession: boolean
    sessionTimeout: number // minutes, 0 = never
    maxStoredAnalysis: number
    clearDataOnLogout: boolean
  }

  // Notification Settings
  notifications: {
    showProcessingAlerts: boolean
    showErrorAlerts: boolean
    soundEnabled: boolean
  }
}

// Default settings
const defaultSettings: AppSettings = {
  theme: "dark",
  forceDesktopMode: true,
  sidebarCollapsed: false,
  compactMode: false,

  cdr: {
    defaultMappingMode: "auto",
    defaultDateFormat: "auto",
    defaultTimeFormat: "auto",
    autoParseOnUpload: true,
    showColumnPreview: true,
    maxPreviewRows: 5,
    exportFormat: "xlsx",
    rememberLastMapping: true,
  },

  geo: {
    defaultMode: "cellular",
    defaultRadioType: "gsm",
    defaultMCC: "470",
    defaultMNC: "1",
    autoQueryOnInput: false,
    mapDefaultZoom: 15,
    mapDefaultStyle: "satellite",
    showAccuracyCircle: true,
    cacheResults: true,
  },

  locationTracking: {
    morningStart: 6,
    morningEnd: 12,
    afternoonStart: 12,
    afternoonEnd: 17,
    eveningStart: 17,
    eveningEnd: 21,
    nightStart: 21,
    nightEnd: 6,
    defaultTopLocations: 50,
    showRoutePatterns: true,
    clusterMarkers: true,
  },

  storage: {
    autoSaveSession: true,
    sessionTimeout: 0,
    maxStoredAnalysis: 10,
    clearDataOnLogout: false,
  },

  notifications: {
    showProcessingAlerts: true,
    showErrorAlerts: true,
    soundEnabled: false,
  },
}

// Hook to use settings globally
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)

  useEffect(() => {
    const stored = localStorage.getItem("rtf-settings")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setSettings({ ...defaultSettings, ...parsed })
      } catch {
        setSettings(defaultSettings)
      }
    }
  }, [])

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings }
    setSettings(updated)
    localStorage.setItem("rtf-settings", JSON.stringify(updated))
  }

  const resetSettings = () => {
    setSettings(defaultSettings)
    localStorage.setItem("rtf-settings", JSON.stringify(defaultSettings))
  }

  return { settings, updateSettings, resetSettings }
}

// Settings Panel Component
export default function SettingsPanel() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)
  const [activeSection, setActiveSection] = useState<string>("display")
  const [saved, setSaved] = useState(false)
  const [storageUsed, setStorageUsed] = useState<string>("0 KB")

  useEffect(() => {
    // Load settings from localStorage
    const stored = localStorage.getItem("rtf-settings")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setSettings({ ...defaultSettings, ...parsed })
      } catch {
        setSettings(defaultSettings)
      }
    }

    // Calculate storage usage
    calculateStorageUsage()
  }, [])

  const calculateStorageUsage = () => {
    let total = 0
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage.getItem(key)?.length || 0
      }
    }
    const kb = (total / 1024).toFixed(2)
    setStorageUsed(`${kb} KB`)
  }

  const saveSettings = () => {
    localStorage.setItem("rtf-settings", JSON.stringify(settings))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)

    // Apply theme immediately
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark")
    } else if (settings.theme === "light") {
      document.documentElement.classList.remove("dark")
    }
  }

  const resetToDefaults = () => {
    if (confirm("Reset all settings to defaults?")) {
      setSettings(defaultSettings)
      localStorage.setItem("rtf-settings", JSON.stringify(defaultSettings))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const exportSettings = () => {
    const data = JSON.stringify(settings, null, 2)
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "rtf-settings.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  const importSettings = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target?.result as string)
          setSettings({ ...defaultSettings, ...imported })
          saveSettings()
        } catch {
          alert("Invalid settings file")
        }
      }
      reader.readAsText(file)
    }
  }

  const clearAllData = () => {
    if (confirm("Clear ALL stored data including analysis history? This cannot be undone.")) {
      const session = localStorage.getItem("rtf-forensic-session")
      localStorage.clear()
      if (session) localStorage.setItem("rtf-forensic-session", session)
      localStorage.setItem("rtf-settings", JSON.stringify(settings))
      calculateStorageUsage()
      alert("All data cleared successfully")
    }
  }

  const sections = [
    { id: "display", name: "Display", icon: Monitor },
    { id: "cdr", name: "CDR Analyzer", icon: FileSpreadsheet },
    { id: "geo", name: "GEO Tool", icon: MapPin },
    { id: "location", name: "Location Tracking", icon: Globe },
    { id: "storage", name: "Data & Storage", icon: Database },
    { id: "notifications", name: "Notifications", icon: Bell },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Settings className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-sm text-muted-foreground">Configure application preferences</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="flex items-center gap-1 text-sm text-green-500">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          <button
            onClick={resetToDefaults}
            className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition flex items-center gap-2 text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={saveSettings}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Navigation */}
        <div className="w-56 flex-shrink-0">
          <nav className="bg-card rounded-xl border border-border p-2 space-y-1 sticky top-20">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                  activeSection === section.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <section.icon className="w-4 h-4" />
                {section.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-1 bg-card rounded-xl border border-border p-6">
          {/* Display Settings */}
          {activeSection === "display" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Palette className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Display Settings</h2>
              </div>

              {/* Theme */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Theme</label>
                <div className="flex gap-2">
                  {[
                    { value: "light", icon: Sun, label: "Light" },
                    { value: "dark", icon: Moon, label: "Dark" },
                    { value: "system", icon: Monitor, label: "System" },
                  ].map((theme) => (
                    <button
                      key={theme.value}
                      onClick={() => setSettings({ ...settings, theme: theme.value as AppSettings["theme"] })}
                      className={`flex-1 px-4 py-3 rounded-lg border transition flex items-center justify-center gap-2 ${
                        settings.theme === theme.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <theme.icon className="w-4 h-4" />
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Force Desktop Mode */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Force Desktop Mode</p>
                  <p className="text-sm text-muted-foreground">Display desktop layout on mobile devices</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, forceDesktopMode: !settings.forceDesktopMode })}
                  className={`w-12 h-6 rounded-full transition ${settings.forceDesktopMode ? "bg-primary" : "bg-muted-foreground/30"}`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.forceDesktopMode ? "translate-x-6" : "translate-x-0.5"}`}
                  />
                </button>
              </div>

              {/* Compact Mode */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Compact Mode</p>
                  <p className="text-sm text-muted-foreground">Reduce spacing and padding throughout the app</p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, compactMode: !settings.compactMode })}
                  className={`w-12 h-6 rounded-full transition ${settings.compactMode ? "bg-primary" : "bg-muted-foreground/30"}`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.compactMode ? "translate-x-6" : "translate-x-0.5"}`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* CDR Analyzer Settings */}
          {activeSection === "cdr" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <FileSpreadsheet className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">CDR Analyzer Settings</h2>
              </div>

              {/* Default Mapping Mode */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Column Mapping Mode</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSettings({ ...settings, cdr: { ...settings.cdr, defaultMappingMode: "auto" } })}
                    className={`flex-1 px-4 py-3 rounded-lg border transition ${
                      settings.cdr.defaultMappingMode === "auto"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    Auto Detect
                  </button>
                  <button
                    onClick={() => setSettings({ ...settings, cdr: { ...settings.cdr, defaultMappingMode: "manual" } })}
                    className={`flex-1 px-4 py-3 rounded-lg border transition ${
                      settings.cdr.defaultMappingMode === "manual"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    Manual
                  </button>
                </div>
              </div>

              {/* Default Date Format */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Date Format</label>
                <select
                  value={settings.cdr.defaultDateFormat}
                  onChange={(e) =>
                    setSettings({ ...settings, cdr: { ...settings.cdr, defaultDateFormat: e.target.value } })
                  }
                  className="w-full px-4 py-2.5 border border-input rounded-lg bg-background text-foreground"
                >
                  <option value="auto">Auto Detect</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                  <option value="DD.MM.YYYY">DD.MM.YYYY</option>
                </select>
              </div>

              {/* Default Time Format */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Time Format</label>
                <select
                  value={settings.cdr.defaultTimeFormat}
                  onChange={(e) =>
                    setSettings({ ...settings, cdr: { ...settings.cdr, defaultTimeFormat: e.target.value } })
                  }
                  className="w-full px-4 py-2.5 border border-input rounded-lg bg-background text-foreground"
                >
                  <option value="auto">Auto Detect</option>
                  <option value="HH:mm:ss">24-hour (HH:mm:ss)</option>
                  <option value="HH:mm">24-hour (HH:mm)</option>
                  <option value="hh:mm:ss A">12-hour (hh:mm:ss AM/PM)</option>
                  <option value="hh:mm A">12-hour (hh:mm AM/PM)</option>
                </select>
              </div>

              {/* Max Preview Rows */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Preview Rows: {settings.cdr.maxPreviewRows}
                </label>
                <input
                  type="range"
                  min="3"
                  max="20"
                  value={settings.cdr.maxPreviewRows}
                  onChange={(e) =>
                    setSettings({ ...settings, cdr: { ...settings.cdr, maxPreviewRows: Number(e.target.value) } })
                  }
                  className="w-full"
                />
              </div>

              {/* Export Format */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Export Format</label>
                <div className="flex gap-2">
                  {["xlsx", "csv", "json"].map((format) => (
                    <button
                      key={format}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          cdr: { ...settings.cdr, exportFormat: format as "xlsx" | "csv" | "json" },
                        })
                      }
                      className={`flex-1 px-4 py-2.5 rounded-lg border transition uppercase text-sm ${
                        settings.cdr.exportFormat === format
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  {
                    key: "autoParseOnUpload",
                    label: "Auto Parse on Upload",
                    desc: "Automatically parse file after upload",
                  },
                  {
                    key: "showColumnPreview",
                    label: "Show Column Preview",
                    desc: "Display data preview in mapping dialog",
                  },
                  {
                    key: "rememberLastMapping",
                    label: "Remember Last Mapping",
                    desc: "Save column mappings for similar files",
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          cdr: { ...settings.cdr, [item.key]: !settings.cdr[item.key as keyof typeof settings.cdr] },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition ${settings.cdr[item.key as keyof typeof settings.cdr] ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.cdr[item.key as keyof typeof settings.cdr] ? "translate-x-6" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GEO Tool Settings */}
          {activeSection === "geo" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">GEO Tool Settings</h2>
              </div>

              {/* Default Mode */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Location Mode</label>
                <div className="flex gap-2">
                  {["cellular", "wifi", "mixed"].map((mode) => (
                    <button
                      key={mode}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          geo: { ...settings.geo, defaultMode: mode as "cellular" | "wifi" | "mixed" },
                        })
                      }
                      className={`flex-1 px-4 py-3 rounded-lg border transition capitalize ${
                        settings.geo.defaultMode === mode
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Radio Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Radio Type</label>
                <select
                  value={settings.geo.defaultRadioType}
                  onChange={(e) =>
                    setSettings({ ...settings, geo: { ...settings.geo, defaultRadioType: e.target.value } })
                  }
                  className="w-full px-4 py-2.5 border border-input rounded-lg bg-background text-foreground"
                >
                  <option value="gsm">GSM</option>
                  <option value="cdma">CDMA</option>
                  <option value="umts">UMTS (3G)</option>
                  <option value="lte">LTE (4G)</option>
                  <option value="nr">NR (5G)</option>
                </select>
              </div>

              {/* Default MCC/MNC */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Default MCC</label>
                  <input
                    type="text"
                    value={settings.geo.defaultMCC}
                    onChange={(e) => setSettings({ ...settings, geo: { ...settings.geo, defaultMCC: e.target.value } })}
                    className="w-full px-4 py-2.5 border border-input rounded-lg bg-background text-foreground"
                    placeholder="470"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Default MNC</label>
                  <select
                    value={settings.geo.defaultMNC}
                    onChange={(e) => setSettings({ ...settings, geo: { ...settings.geo, defaultMNC: e.target.value } })}
                    className="w-full px-4 py-2.5 border border-input rounded-lg bg-background text-foreground"
                  >
                    <option value="1">1 - Grameenphone</option>
                    <option value="2">2 - Robi</option>
                    <option value="3">3 - Banglalink</option>
                    <option value="4">4 - Teletalk</option>
                  </select>
                </div>
              </div>

              {/* Map Default Zoom */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Default Map Zoom: {settings.geo.mapDefaultZoom}
                </label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={settings.geo.mapDefaultZoom}
                  onChange={(e) =>
                    setSettings({ ...settings, geo: { ...settings.geo, mapDefaultZoom: Number(e.target.value) } })
                  }
                  className="w-full"
                />
              </div>

              {/* Map Style */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Default Map Style</label>
                <div className="flex gap-2">
                  {["satellite", "streets", "hybrid"].map((style) => (
                    <button
                      key={style}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          geo: { ...settings.geo, mapDefaultStyle: style as "satellite" | "streets" | "hybrid" },
                        })
                      }
                      className={`flex-1 px-4 py-2.5 rounded-lg border transition capitalize text-sm ${
                        settings.geo.mapDefaultStyle === style
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  {
                    key: "showAccuracyCircle",
                    label: "Show Accuracy Circle",
                    desc: "Display location accuracy radius on map",
                  },
                  { key: "cacheResults", label: "Cache Results", desc: "Store geolocation results locally" },
                  {
                    key: "autoQueryOnInput",
                    label: "Auto Query on Input",
                    desc: "Automatically query when all fields are filled",
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          geo: { ...settings.geo, [item.key]: !settings.geo[item.key as keyof typeof settings.geo] },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition ${settings.geo[item.key as keyof typeof settings.geo] ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.geo[item.key as keyof typeof settings.geo] ? "translate-x-6" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Location Tracking Settings */}
          {activeSection === "location" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Location Tracking Settings</h2>
              </div>

              <p className="text-sm text-muted-foreground">Configure time periods for day segmentation analysis</p>

              {/* Time Period Configuration */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: "Morning", startKey: "morningStart", endKey: "morningEnd", color: "bg-yellow-500" },
                  { name: "Afternoon", startKey: "afternoonStart", endKey: "afternoonEnd", color: "bg-orange-500" },
                  { name: "Evening", startKey: "eveningStart", endKey: "eveningEnd", color: "bg-purple-500" },
                  { name: "Night", startKey: "nightStart", endKey: "nightEnd", color: "bg-blue-900" },
                ].map((period) => (
                  <div key={period.name} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-3 h-3 rounded-full ${period.color}`} />
                      <span className="font-medium">{period.name}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <select
                        value={settings.locationTracking[period.startKey as keyof typeof settings.locationTracking]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            locationTracking: {
                              ...settings.locationTracking,
                              [period.startKey]: Number(e.target.value),
                            },
                          })
                        }
                        className="flex-1 px-2 py-1.5 border border-input rounded bg-background text-sm"
                      >
                        {Array.from({ length: 24 }, (_, i) => (
                          <option key={i} value={i}>
                            {i.toString().padStart(2, "0")}:00
                          </option>
                        ))}
                      </select>
                      <span className="text-muted-foreground">to</span>
                      <select
                        value={settings.locationTracking[period.endKey as keyof typeof settings.locationTracking]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            locationTracking: {
                              ...settings.locationTracking,
                              [period.endKey]: Number(e.target.value),
                            },
                          })
                        }
                        className="flex-1 px-2 py-1.5 border border-input rounded bg-background text-sm"
                      >
                        {Array.from({ length: 24 }, (_, i) => (
                          <option key={i} value={i}>
                            {i.toString().padStart(2, "0")}:00
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {/* Top Locations */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Default Top Locations: {settings.locationTracking.defaultTopLocations}
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="10"
                  value={settings.locationTracking.defaultTopLocations}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      locationTracking: { ...settings.locationTracking, defaultTopLocations: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  { key: "showRoutePatterns", label: "Show Route Patterns", desc: "Display movement paths on map" },
                  { key: "clusterMarkers", label: "Cluster Markers", desc: "Group nearby locations on map" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          locationTracking: {
                            ...settings.locationTracking,
                            [item.key]: !settings.locationTracking[item.key as keyof typeof settings.locationTracking],
                          },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition ${settings.locationTracking[item.key as keyof typeof settings.locationTracking] ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.locationTracking[item.key as keyof typeof settings.locationTracking] ? "translate-x-6" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data & Storage Settings */}
          {activeSection === "storage" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <HardDrive className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Data & Storage Settings</h2>
              </div>

              {/* Storage Usage */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Local Storage Usage</span>
                  <span className="text-sm text-muted-foreground">{storageUsed}</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: "15%" }} />
                </div>
              </div>

              {/* Session Timeout */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Session Timeout:{" "}
                  {settings.storage.sessionTimeout === 0 ? "Never" : `${settings.storage.sessionTimeout} min`}
                </label>
                <input
                  type="range"
                  min="0"
                  max="120"
                  step="15"
                  value={settings.storage.sessionTimeout}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      storage: { ...settings.storage, sessionTimeout: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Max Stored Analysis */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Max Stored Analysis: {settings.storage.maxStoredAnalysis}
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={settings.storage.maxStoredAnalysis}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      storage: { ...settings.storage, maxStoredAnalysis: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  { key: "autoSaveSession", label: "Auto Save Session", desc: "Automatically save session data" },
                  {
                    key: "clearDataOnLogout",
                    label: "Clear Data on Logout",
                    desc: "Remove all analysis data when logging out",
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          storage: {
                            ...settings.storage,
                            [item.key]: !settings.storage[item.key as keyof typeof settings.storage],
                          },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition ${settings.storage[item.key as keyof typeof settings.storage] ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.storage[item.key as keyof typeof settings.storage] ? "translate-x-6" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              {/* Data Management Actions */}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="font-medium text-foreground">Data Management</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={exportSettings}
                    className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition flex items-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Export Settings
                  </button>
                  <label className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition flex items-center gap-2 text-sm cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Import Settings
                    <input type="file" accept=".json" onChange={importSettings} className="hidden" />
                  </label>
                  <button
                    onClick={clearAllData}
                    className="px-4 py-2 border border-destructive text-destructive rounded-lg hover:bg-destructive/10 transition flex items-center gap-2 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All Data
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeSection === "notifications" && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Notification Settings</h2>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: "showProcessingAlerts",
                    label: "Processing Alerts",
                    desc: "Show notifications during file processing",
                  },
                  { key: "showErrorAlerts", label: "Error Alerts", desc: "Display error notifications" },
                  { key: "soundEnabled", label: "Sound Notifications", desc: "Play sound for important events" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          notifications: {
                            ...settings.notifications,
                            [item.key]: !settings.notifications[item.key as keyof typeof settings.notifications],
                          },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition ${settings.notifications[item.key as keyof typeof settings.notifications] ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.notifications[item.key as keyof typeof settings.notifications] ? "translate-x-6" : "translate-x-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* App Info */}
      <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium text-foreground">RTF Digital Forensic Suite</p>
              <p className="text-xs text-muted-foreground">Version 1.0.0 | Build 2024.01</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Developed by RTF Digital Forensic Lab</p>
        </div>
      </div>
    </div>
  )
}
