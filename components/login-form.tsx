"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { Shield, Eye, EyeOff, ChevronDown, Search, Building2, UserCog, Phone } from "lucide-react"
import { policeStations, divisions, getStationsByDivision, type PoliceStation } from "@/lib/police-stations"
import { ADMIN_USERNAME, ADMIN_PASSWORD, DEFAULT_PASSWORD } from "@/lib/auth-types"
import type { User as AuthUser } from "@/lib/auth-types"

interface LoginFormProps {
  onLogin: (user: AuthUser) => void
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [loginMode, setLoginMode] = useState<"station" | "admin">("station")
  const [selectedDivision, setSelectedDivision] = useState("")
  const [selectedStation, setSelectedStation] = useState<PoliceStation | null>(null)
  const [stationSearch, setStationSearch] = useState("")
  const [showStationDropdown, setShowStationDropdown] = useState(false)
  const [adminUsername, setAdminUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Filter stations based on division and search
  const filteredStations = useMemo(() => {
    let stations = selectedDivision ? getStationsByDivision(selectedDivision) : policeStations
    if (stationSearch) {
      const search = stationSearch.toLowerCase()
      stations = stations.filter((s) => s.name.toLowerCase().includes(search) || s.nameBn.includes(stationSearch))
    }
    return stations
  }, [selectedDivision, stationSearch])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    setTimeout(() => {
      if (loginMode === "admin") {
        // Admin login
        if (adminUsername === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
          const user: AuthUser = {
            id: "admin-1",
            username: adminUsername,
            role: "admin",
            loginTime: Date.now(),
          }
          onLogin(user)
        } else {
          setError("Invalid administrator credentials.")
        }
      } else {
        // Police station login
        if (!selectedStation) {
          setError("Please select a police station.")
          setIsLoading(false)
          return
        }
        if (password === DEFAULT_PASSWORD) {
          const user: AuthUser = {
            id: selectedStation.id,
            username: selectedStation.name,
            role: "police_station",
            stationId: selectedStation.id,
            stationName: selectedStation.name,
            loginTime: Date.now(),
          }
          onLogin(user)
        } else {
          setError("Invalid password.")
        }
      }
      setIsLoading(false)
    }, 800)
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="w-full max-w-md px-4">
        <div className="bg-card rounded-2xl shadow-2xl p-8 border border-border/50 backdrop-blur-sm">
          {/* Logo and Branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-4 shadow-lg shadow-emerald-500/20">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-card-foreground">RTF Forensics Suite</h1>
            <p className="text-muted-foreground text-sm mt-1">Digital Forensic Analysis Platform</p>

            {/* Developer Information */}
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="flex items-center justify-center gap-2 text-foreground">
                <Phone className="w-4 h-4 text-emerald-500" />
                <p className="text-sm font-semibold">Developer: RIFAT AHMED</p>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground mt-1">
                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                <p className="text-sm font-medium">Contact: 01760502222</p>
              </div>
            </div>
          </div>

          {/* Login Mode Tabs */}
          <div className="flex mb-6 p-1 bg-muted rounded-lg">
            <button
              type="button"
              onClick={() => {
                setLoginMode("station")
                setError("")
              }}
              className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition flex items-center justify-center gap-2 ${
                loginMode === "station"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="w-4 h-4" />
              Police Station
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode("admin")
                setError("")
              }}
              className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition flex items-center justify-center gap-2 ${
                loginMode === "admin"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <UserCog className="w-4 h-4" />
              Administrator
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm text-center">
                {error}
              </div>
            )}

            {loginMode === "station" ? (
              <>
                {/* Division Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Division (Optional)</label>
                  <select
                    value={selectedDivision}
                    onChange={(e) => {
                      setSelectedDivision(e.target.value)
                      setSelectedStation(null)
                    }}
                    className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground transition-all"
                  >
                    <option value="">All Divisions</option>
                    {divisions.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Police Station Dropdown */}
                <div className="relative">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Police Station <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowStationDropdown(!showStationDropdown)}
                      className="w-full px-4 py-3 border border-input rounded-lg bg-background text-foreground text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    >
                      <span className={selectedStation ? "text-foreground" : "text-muted-foreground"}>
                        {selectedStation ? selectedStation.name : "Select Police Station"}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 transition-transform ${showStationDropdown ? "rotate-180" : ""}`}
                      />
                    </button>

                    {showStationDropdown && (
                      <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-64 overflow-hidden">
                        {/* Search */}
                        <div className="p-2 border-b border-border">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="text"
                              placeholder="Search station..."
                              value={stationSearch}
                              onChange={(e) => setStationSearch(e.target.value)}
                              className="w-full pl-9 pr-4 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                            />
                          </div>
                        </div>
                        {/* Station List */}
                        <div className="overflow-y-auto max-h-48">
                          {filteredStations.length > 0 ? (
                            filteredStations.map((station) => (
                              <button
                                key={station.id}
                                type="button"
                                onClick={() => {
                                  setSelectedStation(station)
                                  setShowStationDropdown(false)
                                  setStationSearch("")
                                }}
                                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-accent transition-all flex items-center justify-between ${
                                  selectedStation?.id === station.id ? "bg-accent" : ""
                                }`}
                              >
                                <div>
                                  <div className="font-medium">{station.name}</div>
                                  <div className="text-xs text-muted-foreground">{station.nameBn}</div>
                                </div>
                                <span className="text-xs text-muted-foreground">{station.district}</span>
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-3 text-sm text-muted-foreground text-center">No stations found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* Admin Username */
              <div>
                <label htmlFor="adminUsername" className="block text-sm font-medium text-foreground mb-2">
                  Admin Username
                </label>
                <input
                  id="adminUsername"
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground transition-all"
                  disabled={isLoading}
                  autoComplete="username"
                />
              </div>
            )}

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground pr-12 transition-all"
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-all"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !password || (loginMode === "station" ? !selectedStation : !adminUsername)}
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Authenticating...
                </>
              ) : (
                `Login as ${loginMode === "admin" ? "Administrator" : "Police Station"}`
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">Authorized personnel only. All activities are logged.</p>
            <p className="text-xs text-muted-foreground mt-1">RTF Digital Forensic Lab - Bangladesh</p>
          </div>
        </div>
      </div>
    </div>
  )
}
