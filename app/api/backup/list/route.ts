import { NextResponse } from "next/server"
import { backupManager } from "@/lib/backup/backup-manager"

export async function GET() {
  try {
    const backups = backupManager.getBackups()
    return NextResponse.json({ success: true, backups })
  } catch (error) {
    console.error("[v0] Failed to list backups:", error)
    return NextResponse.json({ error: "Failed to list backups" }, { status: 500 })
  }
}
