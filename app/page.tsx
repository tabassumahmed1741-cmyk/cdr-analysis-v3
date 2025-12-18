"use client"

import { useState, useEffect } from "react"
import LoginForm from "@/components/login-form"
import MainDashboard from "@/components/main-dashboard"
import PWAInstallPrompt from "@/components/pwa-install-prompt"
import type { User } from "@/lib/auth-types"

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPWAPrompt, setShowPWAPrompt] = useState(false)

  useEffect(() => {
    // Check for existing session
    const session = localStorage.getItem("rtf-forensic-session")
    if (session) {
      try {
        const sessionData = JSON.parse(session)
        setUser(sessionData)
      } catch {
        localStorage.removeItem("rtf-forensic-session")
      }
    }
    setLoading(false)
  }, [])

  const handleLogin = (loggedInUser: User) => {
    // Permanent session storage
    localStorage.setItem("rtf-forensic-session", JSON.stringify(loggedInUser))
    setUser(loggedInUser)
    setShowPWAPrompt(true)
  }

  const handleLogout = () => {
    localStorage.removeItem("rtf-forensic-session")
    setUser(null)
  }

  const handleAdminSwitch = (adminUser: User) => {
    // Switch to admin user
    localStorage.setItem("rtf-forensic-session", JSON.stringify(adminUser))
    setUser(adminUser)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-500 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <div className="text-xl font-semibold text-white">RTF Forensics Suite</div>
          <div className="text-sm text-white/60 mt-1">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <>
      {user ? (
        <>
          <MainDashboard user={user} onLogout={handleLogout} onAdminSwitch={handleAdminSwitch} />
          {showPWAPrompt && <PWAInstallPrompt showOnLogin={true} onClose={() => setShowPWAPrompt(false)} />}
        </>
      ) : (
        <LoginForm onLogin={handleLogin} />
      )}
    </>
  )
}
