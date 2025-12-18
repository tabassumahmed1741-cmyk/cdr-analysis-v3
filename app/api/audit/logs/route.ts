import { NextResponse } from "next/server"
import type { ActivityLog } from "@/lib/admin-types"

// Mock logs
const mockLogs: ActivityLog[] = Array.from({ length: 50 }, (_, i) => ({
  id: `log_${i}`,
  userId: `user_${Math.floor(Math.random() * 5)}`,
  username: ["admin", "inspector_sharma", "analyst_kumar"][Math.floor(Math.random() * 3)],
  action: ["UPLOAD", "ACCESS", "DELETE", "CONFIGURE", "SECURITY"][Math.floor(Math.random() * 5)],
  resource: ["FILE", "DATA", "SYSTEM", "USER"][Math.floor(Math.random() * 4)],
  details: `Activity ${i} details`,
  severity: ["info", "warning", "error", "critical"][Math.floor(Math.random() * 4)] as ActivityLog["severity"],
  timestamp: Date.now() - Math.random() * 86400000 * 7,
}))

export async function GET() {
  return NextResponse.json({ success: true, logs: mockLogs })
}
