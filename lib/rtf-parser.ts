import { CDR_CONSTANTS } from "./cdr-constants"

export interface ParsedCDREntry {
  timestamp: string
  caller: string
  callee: string
  duration: number
  mcc: number
  mnc: number
  lac: number
  cid: number
  networkType: string
  location?: {
    lat: number
    lon: number
    accuracy: number
    address: string
  }
}

export async function parseRTFFile(file: File): Promise<string> {
  // Parse RTF file - extract plain text content
  const text = await file.text()

  // Remove RTF control sequences
  let cleaned = text.replace(/\\[a-z]+\d*/g, " ")
  cleaned = cleaned.replace(/[{}]/g, "")
  cleaned = cleaned.replace(/\s+/g, " ")

  return cleaned
}

export function extractCDREntries(content: string): ParsedCDREntry[] {
  // Parse structured CDR data from text content
  // Typically looks for tables with Timestamp, Caller, Callee, Duration, etc.
  const entries: ParsedCDREntry[] = []

  // This is a simplified parser - in production, use more robust parsing
  // based on actual RTF structure
  const lines = content.split("\n").filter((line) => line.trim())

  for (const line of lines) {
    const entry = parseCDRLine(line)
    if (entry) {
      entries.push(entry)
    }
  }

  return entries
}

function parseCDRLine(line: string): ParsedCDREntry | null {
  // Parse individual CDR line
  // Expected format example: "2024-01-01 10:30:45 | +880123456789 | +880987654321 | 300 | 470 | 1 | 5000 | 2000 | GSM"

  const parts = line.split("|").map((p) => p.trim())

  if (parts.length < 9) return null

  try {
    const mcc = Number.parseInt(parts[5])
    const mnc = Number.parseInt(parts[6])
    const lac = Number.parseInt(parts[7])
    const cid = Number.parseInt(parts[8])

    // Validate ranges
    if (!isValidCDRData(mcc, mnc, lac, cid, parts[9])) {
      return null
    }

    return {
      timestamp: parts[0],
      caller: parts[1],
      callee: parts[2],
      duration: Number.parseInt(parts[3]),
      mcc,
      mnc,
      lac,
      cid,
      networkType: parts[9] || "GSM",
    }
  } catch {
    return null
  }
}

export function isValidCDRData(mcc: number, mnc: number, lac: number, cid: number, networkType: string): boolean {
  if (mcc !== CDR_CONSTANTS.MCC) return false
  if (mnc < CDR_CONSTANTS.MNC_RANGE.min || mnc > CDR_CONSTANTS.MNC_RANGE.max) return false
  if (lac < CDR_CONSTANTS.LAC_RANGE.min || lac > CDR_CONSTANTS.LAC_RANGE.max) return false
  if (cid < CDR_CONSTANTS.CID_RANGE.min || cid > CDR_CONSTANTS.CID_RANGE.max) return false
  if (!CDR_CONSTANTS.ALLOWED_RADIOS.includes(networkType)) return false

  return true
}
