"use client"

import type React from "react"

import { useEffect } from "react"
import "@/app/register-sw"

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let deferredPrompt: any

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault()
      deferredPrompt = e
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  return <>{children}</>
}
