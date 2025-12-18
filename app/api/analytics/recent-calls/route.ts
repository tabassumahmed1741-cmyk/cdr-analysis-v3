import { NextResponse } from "next/server"

export async function GET() {
  // Generate mock call records
  const types = ["Incoming", "Outgoing", "Missed"]
  const locations = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"]

  const data = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    location: locations[Math.floor(Math.random() * locations.length)],
    timestamp: Date.now() - Math.floor(Math.random() * 86400000),
    duration: Math.floor(Math.random() * 600),
    type: types[Math.floor(Math.random() * types.length)],
  }))

  return NextResponse.json({ data })
}
