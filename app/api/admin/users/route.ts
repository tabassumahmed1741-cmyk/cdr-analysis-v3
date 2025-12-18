import { NextResponse } from "next/server"
import type { StationUser } from "@/lib/admin-types"

// Mock data - replace with database queries
const mockUsers: StationUser[] = [
  {
    id: "user_1",
    username: "inspector_sharma",
    stationId: "station_1",
    stationName: "Mumbai Central Police Station",
    role: "station_admin",
    permissions: ["upload_data", "view_analysis", "export_reports", "manage_cases"],
    isActive: true,
    lastLogin: Date.now() - 3600000,
    createdAt: Date.now() - 2592000000,
  },
  {
    id: "user_2",
    username: "analyst_kumar",
    stationId: "station_1",
    stationName: "Mumbai Central Police Station",
    role: "analyst",
    permissions: ["upload_data", "view_analysis", "export_reports"],
    isActive: true,
    lastLogin: Date.now() - 7200000,
    createdAt: Date.now() - 1296000000,
  },
]

export async function GET() {
  return NextResponse.json({ success: true, users: mockUsers })
}
