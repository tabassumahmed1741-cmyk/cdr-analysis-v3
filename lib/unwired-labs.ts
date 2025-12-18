// This file now only exports types, constants, and validation functions

export const BANGLADESH_MCC = 470
export const OPERATORS: Record<number, string> = {
  1: "Grameenphone",
  2: "Robi",
  3: "Banglalink",
  4: "Teletalk",
}

export const MNC_RANGES: Record<string, [number, number]> = {
  gsm: [0, 999],
  cdma: [1, 32767],
  umts: [0, 999],
  lte: [0, 999],
  nbiot: [0, 999],
  nr: [0, 999],
}

export const LAC_RANGES: Record<string, [number, number]> = {
  gsm: [0, 65533],
  cdma: [0, 65534],
  umts: [0, 65533],
  lte: [0, 65533],
  nbiot: [0, 65533],
  nr: [0, 16777215],
}

export const CID_RANGES: Record<string, [number, number]> = {
  gsm: [0, 65535],
  cdma: [0, 65535],
  umts: [0, 268435455],
  lte: [0, 268435455],
  nbiot: [0, 268435455],
  nr: [0, 68719476735],
}

export interface GeolocationResult {
  lat: number | null
  lon: number | null
  address: string
  accuracy: number
}

export function validateInteger(value: string | number, min: number, max: number): number | null {
  try {
    const val = typeof value === "string" ? Number.parseInt(value, 10) : value
    if (!isNaN(val) && val >= min && val <= max) {
      return val
    }
  } catch (e) {
    console.error("Validation error:", e)
  }
  return null
}

export async function getLocation(
  mnc: number,
  lac: number,
  cid: number,
  radio = "gsm",
  address = 1,
): Promise<GeolocationResult> {
  try {
    const response = await fetch("/api/geolocation/cell", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mnc, lac, cid, radio, address }),
    })

    if (!response.ok) {
      return {
        lat: null,
        lon: null,
        address: "Geolocation request failed",
        accuracy: 0,
      }
    }

    return await response.json()
  } catch (error) {
    console.error("Geolocation API error:", error)
    return {
      lat: null,
      lon: null,
      address: "Geolocation failed",
      accuracy: 0,
    }
  }
}

export async function queryBatchCells(
  cells: Array<{ mnc: number; lac: number; cid: number; radio?: string }>,
): Promise<GeolocationResult[]> {
  try {
    const response = await fetch("/api/geolocation/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cells }),
    })

    if (!response.ok) {
      return cells.map(() => ({
        lat: null,
        lon: null,
        address: "Batch geolocation failed",
        accuracy: 0,
      }))
    }

    return await response.json()
  } catch (error) {
    console.error("Batch geolocation error:", error)
    return cells.map(() => ({
      lat: null,
      lon: null,
      address: "Geolocation failed",
      accuracy: 0,
    }))
  }
}
