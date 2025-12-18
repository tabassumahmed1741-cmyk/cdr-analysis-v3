import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const log = await request.json()

    console.log("[v0] Audit log received:", log.action, "-", log.resource)

    // Save to database (implementation needed)
    // await db.insert(activityLogs).values(log)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Failed to save audit log:", error)
    return NextResponse.json({ error: "Failed to save log" }, { status: 500 })
  }
}
