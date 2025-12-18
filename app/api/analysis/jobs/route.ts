import { type NextRequest, NextResponse } from "next/server"
import { analysisQueue } from "@/lib/analysis-queue"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 })
    }

    const jobs = analysisQueue.getUserJobs(userId)

    return NextResponse.json({ success: true, jobs })
  } catch (error) {
    console.error("[v0] Failed to fetch jobs:", error)
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 })
  }
}
