import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { mcc, mnc, lac, cid, radioType } = await request.json()

    const apiToken = process.env.UNWIRED_API_TOKEN

    if (!apiToken) {
      return NextResponse.json({ error: "Geolocation API not configured" }, { status: 503 })
    }

    // Query Unwired Labs API for geolocation
    // In production, batch these queries to avoid rate limits
    const response = await fetch("https://unwiredlabs.com/api/v2/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token: apiToken,
        mcc,
        mnc,
        lac,
        cells: [{ cellid: cid }],
        radio: radioType,
      }),
    })

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to query geolocation" }, { status: 502 })
    }

    const data = await response.json()

    if (data.status === 200) {
      return NextResponse.json({
        lat: data.lat,
        lon: data.lon,
        accuracy: data.accuracy,
        address: `${data.address || "Cell Tower"}`,
      })
    }

    return NextResponse.json({ error: "No location data found" }, { status: 404 })
  } catch (error) {
    return NextResponse.json({ error: "Geolocation query failed" }, { status: 500 })
  }
}
