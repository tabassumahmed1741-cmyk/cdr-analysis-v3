import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    const { sessionId } = params

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID required" }, { status: 400 })
    }

    // In a real implementation, this would delete from database
    // For now, just return success since client handles localStorage
    console.log("[v0] Resetting session:", sessionId)

    return NextResponse.json({
      success: true,
      message: "Session data cleared successfully",
    })
  } catch (error) {
    console.error("[v0] Session reset error:", error)
    return NextResponse.json({ error: "Failed to reset session" }, { status: 500 })
  }
}
