import { type NextRequest, NextResponse } from "next/server"
import { parseRTFFile, extractCDREntries, type ParsedCDREntry } from "@/lib/rtf-parser"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    let mockData

    if (file.name.endsWith(".rtf")) {
      // Process RTF file
      const rtfContent = await parseRTFFile(file)
      const cdrEntries = extractCDREntries(rtfContent)

      mockData = generateMockDataFromRTF(cdrEntries)
    } else {
      // Process Excel file (existing logic)
      await new Promise((resolve) => setTimeout(resolve, 1500))
      mockData = {
        summary: {
          uniqueBParties: 1243,
          totalCalls: 15847,
          totalDuration: "1234h:45m:32s",
          dataStart: "2024-01-01 08:30",
          dataEnd: "2024-01-15 22:15",
          lastBTS: "Tower 42 - Downtown",
        },
        bParties: generateMockBParties(100),
        top100: generateTop100BParties(),
        frequencies: {
          hourly: generateHourlyFrequency(),
          daily: generateDailyFrequency(),
        },
        btsList: generateBTSLocations(),
      }
    }

    return NextResponse.json(mockData)
  } catch (error) {
    console.error("[v0] Analysis processing error:", error)
    return NextResponse.json({ error: "Failed to process file" }, { status: 500 })
  }
}

function generateMockDataFromRTF(cdrEntries: ParsedCDREntry[]) {
  const uniqueNumbers = new Set(cdrEntries.map((e) => e.callee))
  const totalDuration = cdrEntries.reduce((sum, e) => sum + (e.duration || 0), 0)

  return {
    summary: {
      uniqueBParties: uniqueNumbers.size,
      totalCalls: cdrEntries.length,
      totalDuration: formatDuration(totalDuration),
      dataStart: cdrEntries[0]?.timestamp || "Unknown",
      dataEnd: cdrEntries[cdrEntries.length - 1]?.timestamp || "Unknown",
      lastBTS: "Data from RTF Analysis",
    },
    bParties: generateMockBParties(Math.min(100, uniqueNumbers.size)),
    top100: generateTop100BParties(),
    frequencies: {
      hourly: generateHourlyFrequency(),
      daily: generateDailyFrequency(),
    },
    btsList: generateBTSLocations(),
  }
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours}h:${String(minutes).padStart(2, "0")}m:${String(secs).padStart(2, "0")}s`
}

function generateMockBParties(count: number) {
  const bParties = []
  for (let i = 0; i < count; i++) {
    const calls = Math.floor(Math.random() * 500) + 10
    const hours = Math.floor(Math.random() * 100)
    const minutes = Math.floor(Math.random() * 60)
    const seconds = Math.floor(Math.random() * 60)

    bParties.push({
      number: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      calls,
      duration: `${hours}h:${String(minutes).padStart(2, "0")}m:${String(seconds).padStart(2, "0")}s`,
      firstCall: `2024-01-${String(Math.floor(Math.random() * 15) + 1).padStart(2, "0")} ${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      lastCall: `2024-01-${String(Math.floor(Math.random() * 15) + 1).padStart(2, "0")} ${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
    })
  }
  return bParties
}

function generateTop100BParties() {
  const top100 = []
  for (let i = 1; i <= 100; i++) {
    const calls = Math.floor(Math.random() * 500) + 100
    const hours = Math.floor(Math.random() * 200)
    const minutes = Math.floor(Math.random() * 60)
    const seconds = Math.floor(Math.random() * 60)

    top100.push({
      rank: i,
      number: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      calls,
      duration: `${hours}h:${String(minutes).padStart(2, "0")}m:${String(seconds).padStart(2, "0")}s`,
      firstCall: `2024-01-${String(Math.floor(Math.random() * 15) + 1).padStart(2, "0")} ${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      lastCall: `2024-01-${String(Math.floor(Math.random() * 15) + 1).padStart(2, "0")} ${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
    })
  }
  return top100
}

function generateHourlyFrequency() {
  const hourly = []
  for (let hour = 0; hour < 24; hour++) {
    hourly.push({
      hour,
      count: Math.floor(Math.random() * 200) + 50,
    })
  }
  return hourly
}

function generateDailyFrequency() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  return days.map((day) => ({
    day,
    count: Math.floor(Math.random() * 2000) + 500,
  }))
}

function generateBTSLocations() {
  const locations = [
    "Tower 42 - Downtown",
    "Tower 15 - Uptown",
    "Tower 88 - Midtown",
    "Tower 23 - Harbor",
    "Tower 67 - Airport",
    "Tower 11 - Industrial",
    "Tower 45 - Residential",
    "Tower 33 - Commercial",
  ]

  return locations.map((location) => ({
    location,
    count: Math.floor(Math.random() * 3000) + 500,
  }))
}
