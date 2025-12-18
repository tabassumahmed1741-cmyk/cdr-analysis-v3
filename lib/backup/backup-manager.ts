export interface BackupInfo {
  id: string
  type: "full" | "incremental" | "manual"
  status: "pending" | "in_progress" | "completed" | "failed"
  size: number
  startTime: number
  endTime?: number
  error?: string
}

class BackupManager {
  private backups: BackupInfo[] = []
  private isBackupRunning = false

  async createBackup(type: "full" | "incremental" | "manual" = "manual"): Promise<string> {
    if (this.isBackupRunning) {
      throw new Error("Backup already in progress")
    }

    const backupId = `backup_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const backup: BackupInfo = {
      id: backupId,
      type,
      status: "pending",
      size: 0,
      startTime: Date.now(),
    }

    this.backups.push(backup)
    this.isBackupRunning = true

    console.log("[v0] Starting backup:", backupId, "Type:", type)

    // Perform backup asynchronously
    this.performBackup(backup)
      .then((size) => {
        backup.status = "completed"
        backup.endTime = Date.now()
        backup.size = size
        console.log("[v0] Backup completed:", backupId, "Size:", size, "bytes")
      })
      .catch((error) => {
        backup.status = "failed"
        backup.endTime = Date.now()
        backup.error = error instanceof Error ? error.message : "Unknown error"
        console.error("[v0] Backup failed:", backupId, error)
      })
      .finally(() => {
        this.isBackupRunning = false
      })

    return backupId
  }

  private async performBackup(backup: BackupInfo): Promise<number> {
    backup.status = "in_progress"

    // Simulate backup process
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Call backup API
    const response = await fetch("/api/backup/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ backupId: backup.id, type: backup.type }),
    })

    if (!response.ok) {
      throw new Error("Backup API failed")
    }

    const result = await response.json()
    return result.size || 0
  }

  async restoreBackup(backupId: string): Promise<void> {
    const backup = this.backups.find((b) => b.id === backupId)
    if (!backup) {
      throw new Error("Backup not found")
    }

    if (backup.status !== "completed") {
      throw new Error("Cannot restore incomplete backup")
    }

    console.log("[v0] Restoring backup:", backupId)

    // Call restore API
    const response = await fetch("/api/backup/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ backupId }),
    })

    if (!response.ok) {
      throw new Error("Restore failed")
    }

    console.log("[v0] Backup restored successfully:", backupId)
  }

  getBackups(): BackupInfo[] {
    return [...this.backups].sort((a, b) => b.startTime - a.startTime)
  }

  getBackup(backupId: string): BackupInfo | undefined {
    return this.backups.find((b) => b.id === backupId)
  }

  async scheduleAutoBackup(intervalHours = 24): Promise<void> {
    const intervalMs = intervalHours * 60 * 60 * 1000

    setInterval(async () => {
      try {
        console.log("[v0] Running scheduled backup")
        await this.createBackup("incremental")
      } catch (error) {
        console.error("[v0] Scheduled backup failed:", error)
      }
    }, intervalMs)

    // Run first backup immediately
    await this.createBackup("incremental")
  }
}

export const backupManager = new BackupManager()
