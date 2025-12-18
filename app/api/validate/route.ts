import { type NextRequest, NextResponse } from "next/server"
import { DataValidator } from "@/lib/data-validator"

export async function POST(request: NextRequest) {
  try {
    const { data, fileId, fileName } = await request.json()

    if (!data || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Invalid or empty data" }, { status: 400 })
    }

    console.log("[v0] Starting validation for", fileName, "with", data.length, "rows")

    const validator = new DataValidator(data)
    const report = await validator.analyze()

    // Add file info to report
    report.fileId = fileId
    report.fileName = fileName

    console.log("[v0] Validation complete. Found", report.issues.length, "issue types")

    return NextResponse.json({ success: true, report })
  } catch (error) {
    console.error("[v0] Validation error:", error)
    return NextResponse.json(
      { error: "Failed to validate data", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
