"use client"

import type React from "react"
import { useState } from "react"
import { X, Shield, Eye, EyeOff, UserCog } from "lucide-react"
import { ADMIN_USERNAME, ADMIN_PASSWORD, type User } from "@/lib/auth-types"

interface AdminLoginModalProps {
  isOpen: boolean
  onClose: () => void
  onAdminLogin: (user: User) => void
}

export default function AdminLoginModal({ isOpen, onClose, onAdminLogin }: AdminLoginModalProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    setTimeout(() => {
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        const adminUser: User = {
          id: "admin-1",
          username: username,
          role: "admin",
          loginTime: Date.now(),
        }
        onAdminLogin(adminUser)
        onClose()
      } else {
        setError("Invalid administrator credentials.")
      }
      setIsLoading(false)
    }, 500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md mx-4 border border-border overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <UserCog className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Administrator Panel</h2>
              <p className="text-xs text-white/80">Elevated Access Required</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm text-center">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="adminUser" className="block text-sm font-medium text-foreground mb-2">
              Admin Username
            </label>
            <input
              id="adminUser"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-background text-foreground"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="adminPass" className="block text-sm font-medium text-foreground mb-2">
              Admin Password
            </label>
            <div className="relative">
              <input
                id="adminPass"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-background text-foreground pr-12"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !username || !password}
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Verifying...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Access Admin Panel
              </>
            )}
          </button>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Administrator access is restricted. All login attempts are logged.
          </p>
        </form>
      </div>
    </div>
  )
}
