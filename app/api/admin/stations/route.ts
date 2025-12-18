import { NextResponse } from "next/server"
import type { PoliceStation } from "@/lib/admin-types"

// Mock data - replace with database queries
const mockStations: PoliceStation[] = [
  {
    id: "station_1",
    name: "Mumbai Central Police Station",
    code: "MUM-CENTRAL-01",
    district: "Mumbai",
    state: "Maharashtra",
    address: "Central Mumbai, Maharashtra 400001",
    phone: "+91-22-23456789",
    email: "mumbaicentral@police.gov.in",
    isActive: true,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now(),
  },
  {
    id: "station_2",
    name: "Delhi Connaught Place PS",
    code: "DEL-CP-01",
    district: "Central Delhi",
    state: "Delhi",
    address: "Connaught Place, New Delhi 110001",
    phone: "+91-11-23456789",
    email: "cp@delhipolice.gov.in",
    isActive: true,
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now(),
  },
]

export async function GET() {
  return NextResponse.json({ success: true, stations: mockStations })
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const newStation: PoliceStation = {
      id: `station_${Date.now()}`,
      ...data,
      isActive: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    mockStations.push(newStation)
    return NextResponse.json({ success: true, station: newStation })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create station" }, { status: 500 })
  }
}
