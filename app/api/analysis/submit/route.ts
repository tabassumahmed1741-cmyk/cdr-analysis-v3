import { type NextRequest, NextResponse } from "next/server"
import { analysisQueue } from "@/lib/analysis-queue"

export async function POST(request: NextRequest) {
  try {
    const { userId, fileId, fileName, analysisType, parameters, priority = 5 } = await request.json()

    if (!userId || !fileId || !analysisType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log("[v0] Submitting analysis job:", analysisType, "for file:", fileName)

    const jobId = await analysisQueue.addJob({
      userId,
      fileId,
      fileName,
      analysisType,
      priority,
      parameters,
    })

    return NextResponse.json({ success: true, jobId, message: "Analysis job submitted" })
  } catch (error) {
    console.error("[v0] Failed to submit job:", error)
    return NextResponse.json({ error: "Failed to submit analysis job" }, { status: 500 })
  }
}
