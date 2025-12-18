import { type NextRequest, NextResponse } from "next/server"
import { DataValidator } from "@/lib/data-validator"

export async function POST(request: NextRequest) {
  try {
    const { data, actions } = await request.json()

    if (!data || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Invalid or empty data" }, { status: 400 })
    }

    if (!actions || !Array.isArray(actions)) {
      return NextResponse.json({ error: "No cleaning actions specified" }, { status: 400 })
    }

    console.log("[v0] Starting data cleaning with actions:", actions)

    const validator = new DataValidator(data)
    const { data: cleanedData, report } = await validator.cleanData(actions)

    console.log("[v0] Cleaning complete. Processed", cleanedData.length, "rows")

    return NextResponse.json({
      success: true,
      cleanedData,
      report,
      originalRowCount: data.length,
      cleanedRowCount: cleanedData.length,
    })
  } catch (error) {
    console.error("[v0] Cleaning error:", error)
    return NextResponse.json(
      { error: "Failed to clean data", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
