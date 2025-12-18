import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "RTF Digital Forensic Suite",
  description:
    "Advanced CDR Analysis & Geolocation Toolkit for Digital Forensics - Developed by Rifat Ahmed (01760502222)",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RTF Forensic Suite",
  },
  openGraph: {
    type: "website",
    title: "RTF Digital Forensic Suite",
    description: "Advanced CDR Analysis & Geolocation Toolkit for Digital Forensics",
    siteName: "RTF Forensics",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "RTF Digital Forensic Suite Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RTF Digital Forensic Suite",
    description: "Advanced CDR Analysis & Geolocation Toolkit for Digital Forensics",
    images: ["/og-image.jpg"],
    creator: "@rifatahmed",
  },
  keywords: ["CDR Analysis", "Digital Forensics", "Geolocation", "RTF", "Bangladesh Police", "Forensic Tools"],
  authors: [{ name: "Rifat Ahmed" }],
  creator: "Rifat Ahmed",
  publisher: "RTF Digital Forensic Lab",
  robots: {
    index: false,
    follow: false,
  },
  generator: "v0.app",
}

export const viewport: Viewport = {
  width: 1200,
  initialScale: 0.5,
  minimumScale: 0.25,
  maximumScale: 2,
  userScalable: true,
  themeColor: "#1e3a5f",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1e3a5f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="RTF Forensics" />
        <meta name="HandheldFriendly" content="false" />
        <meta name="MobileOptimized" content="1200" />

        {/* Apple Touch Icons for iOS */}
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.jpg" />
        <link rel="apple-touch-icon" sizes="152x152" href="/apple-icon.jpg" />
        <link rel="apple-touch-icon" sizes="144x144" href="/apple-icon.jpg" />
        <link rel="apple-touch-icon" sizes="120x120" href="/apple-icon.jpg" />

        {/* Standard favicon */}
        <link rel="icon" type="image/png" sizes="32x32" href="/icon-dark-32x32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.jpg" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.jpg" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />

        {/* Microsoft specific */}
        <meta name="msapplication-TileColor" content="#1e3a5f" />
        <meta name="msapplication-TileImage" content="/icon-192.jpg" />
        <meta name="msapplication-config" content="/browserconfig.xml" />

        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('[v0] ServiceWorker registration successful:', registration.scope);
                    },
                    function(err) {
                      console.log('[v0] ServiceWorker registration failed:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
