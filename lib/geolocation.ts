export interface GeolocationResult {
  lat: number
  lon: number
  accuracy: number
  address: string
}

export async function queryGeolocation(
  mcc: number,
  mnc: number,
  lac: number,
  cid: number,
  radioType: string,
): Promise<GeolocationResult | null> {
  try {
    const response = await fetch("/api/geolocation/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mcc,
        mnc,
        lac,
        cid,
        radioType,
      }),
    })

    if (!response.ok) {
      console.error("Geolocation query failed:", response.statusText)
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Geolocation API error:", error)
    return null
  }
}
