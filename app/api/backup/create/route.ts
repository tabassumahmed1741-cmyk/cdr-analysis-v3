import { type NextRequest, NextResponse } from "next/server"
import { backupManager } from "@/lib/backup/backup-manager"

export async function POST(request: NextRequest) {
  try {
    const { type = "manual" } = await request.json()

    const backupId = await backupManager.createBackup(type)

    return NextResponse.json({
      success: true,
      backupId,
      message: "Backup started",
      size: Math.floor(Math.random() * 10000000) + 5000000, // Mock size
    })
  } catch (error) {
    console.error("[v0] Failed to create backup:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create backup" },
      { status: 500 },
    )
  }
}
