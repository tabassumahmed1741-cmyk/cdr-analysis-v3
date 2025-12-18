import { type NextRequest, NextResponse } from "next/server"
import { analysisQueue } from "@/lib/analysis-queue"

export async function POST(request: NextRequest) {
  try {
    const { jobId } = await request.json()

    if (!jobId) {
      return NextResponse.json({ error: "Job ID required" }, { status: 400 })
    }

    const success = analysisQueue.pauseJob(jobId)

    if (!success) {
      return NextResponse.json({ error: "Failed to pause job" }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: "Job paused" })
  } catch (error) {
    console.error("[v0] Failed to pause job:", error)
    return NextResponse.json({ error: "Failed to pause job" }, { status: 500 })
  }
}
