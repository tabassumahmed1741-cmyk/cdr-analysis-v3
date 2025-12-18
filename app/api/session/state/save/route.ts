import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { session_id, state_data } = body

    if (!session_id || !state_data) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a real implementation, this would save to a database
    // For now, we'll just return success since client uses localStorage
    console.log("[v0] Saving session state:", session_id)

    return NextResponse.json({
      success: true,
      message: "Session state saved successfully",
    })
  } catch (error) {
    console.error("[v0] Session save error:", error)
    return NextResponse.json({ error: "Failed to save session state" }, { status: 500 })
  }
}
