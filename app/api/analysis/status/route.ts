import { NextResponse } from "next/server"
import { analysisQueue } from "@/lib/analysis-queue"

export async function GET() {
  try {
    const status = analysisQueue.getQueueStatus()
    return NextResponse.json({ success: true, status })
  } catch (error) {
    console.error("[v0] Failed to fetch queue status:", error)
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 })
  }
}
