import { type NextRequest, NextResponse } from "next/server"

const UNWIRED_TOKEN = process.env.UNWIRED_API_TOKEN || process.env.UNWIRED_TOKEN
const API_URL = "https://ap1.unwiredlabs.com/v2/process.php"
const BANGLADESH_MCC = 470

const MNC_RANGES: Record<string, [number, number]> = {
  gsm: [0, 999],
  cdma: [1, 32767],
  umts: [0, 999],
  lte: [0, 999],
  nbiot: [0, 999],
  nr: [0, 999],
}

const LAC_RANGES: Record<string, [number, number]> = {
  gsm: [0, 65533],
  cdma: [0, 65534],
  umts: [0, 65533],
  lte: [0, 65533],
  nbiot: [0, 65533],
  nr: [0, 16777215],
}

const CID_RANGES: Record<string, [number, number]> = {
  gsm: [0, 65535],
  cdma: [0, 65535],
  umts: [0, 268435455],
  lte: [0, 268435455],
  nbiot: [0, 268435455],
  nr: [0, 68719476735],
}

function validateInteger(value: number, min: number, max: number): boolean {
  return !isNaN(value) && value >= min && value <= max
}

export async function POST(request: NextRequest) {
  if (!UNWIRED_TOKEN) {
    return NextResponse.json(
      { lat: null, lon: null, address: "API token not configured", accuracy: 0 },
      { status: 500 },
    )
  }

  try {
    const { mnc, lac, cid, radio = "gsm", address = 1 } = await request.json()

    const mncRange = MNC_RANGES[radio] || MNC_RANGES.gsm
    const lacRange = LAC_RANGES[radio] || LAC_RANGES.gsm
    const cidRange = CID_RANGES[radio] || CID_RANGES.gsm

    if (
      !validateInteger(mnc, mncRange[0], mncRange[1]) ||
      !validateInteger(lac, lacRange[0], lacRange[1]) ||
      !validateInteger(cid, cidRange[0], cidRange[1])
    ) {
      return NextResponse.json({
        lat: null,
        lon: null,
        address: "Invalid input parameters",
        accuracy: 0,
      })
    }

    const payload = {
      token: UNWIRED_TOKEN,
      radio: radio,
      mcc: BANGLADESH_MCC,
      mnc: mnc,
      cells: [{ lac: lac, cid: cid }],
      address: address,
    }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (data.status === "ok") {
      return NextResponse.json({
        lat: data.lat,
        lon: data.lon,
        address: data.address || "No address found",
        accuracy: data.accuracy || 0,
      })
    }

    return NextResponse.json({
      lat: null,
      lon: null,
      address: data.message || "Geolocation failed",
      accuracy: 0,
    })
  } catch (error) {
    console.error("Geolocation API error:", error)
    return NextResponse.json({ lat: null, lon: null, address: "Server error", accuracy: 0 }, { status: 500 })
  }
}
