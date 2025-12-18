"use client"

import { useState, useEffect } from "react"
import { Download, Smartphone, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

interface PWAInstallButtonProps {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  showIcon?: boolean
}

export default function PWAInstallButton({
  variant = "default",
  size = "default",
  className = "",
  showIcon = true,
}: PWAInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    // Check if already installed
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches
    const isIOSStandalone = (window.navigator as any).standalone === true
    setIsInstalled(isStandalone || isIOSStandalone)

    // Check if mobile device
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent))

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    // Listen for app installed event
    window.addEventListener("appinstalled", () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setIsInstalling(false)
    })

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      return
    }

    setIsInstalling(true)

    try {
      // Show the install prompt
      await deferredPrompt.prompt()

      // Wait for the user's response
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === "accepted") {
        console.log("[v0] User accepted the install prompt")
        setDeferredPrompt(null)
      } else {
        console.log("[v0] User dismissed the install prompt")
        setIsInstalling(false)
      }
    } catch (error) {
      console.error("[v0] Error showing install prompt:", error)
      setIsInstalling(false)
    }
  }

  // Don't show if already installed
  if (isInstalled) {
    return (
      <Button variant="outline" size={size} className={className} disabled>
        {showIcon && <Check className="w-4 h-4 mr-2" />}
        Installed
      </Button>
    )
  }

  // Don't show if no prompt available
  if (!deferredPrompt) {
    return null
  }

  return (
    <Button onClick={handleInstallClick} variant={variant} size={size} className={className} disabled={isInstalling}>
      {showIcon && (isMobile ? <Smartphone className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />)}
      {isInstalling ? "Installing..." : "Add to Home"}
    </Button>
  )
}
