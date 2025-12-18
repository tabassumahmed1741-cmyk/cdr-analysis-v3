import type { ActivityLog } from "../admin-types"

class AuditLogger {
  private logs: ActivityLog[] = []

  async log(log: Omit<ActivityLog, "id" | "timestamp">): Promise<void> {
    const entry: ActivityLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      timestamp: Date.now(),
    }

    this.logs.push(entry)
    console.log("[v0] Audit Log:", entry.action, "-", entry.resource, "by", entry.username)

    // Send to database
    try {
      await fetch("/api/audit/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      })
    } catch (error) {
      console.error("[v0] Failed to save audit log:", error)
    }

    // Keep only last 1000 logs in memory
    if (this.logs.length > 1000) {
      this.logs.shift()
    }
  }

  async logUpload(userId: string, username: string, fileName: string, fileSize: number): Promise<void> {
    await this.log({
      userId,
      username,
      action: "UPLOAD",
      resource: "FILE",
      details: `Uploaded file: ${fileName} (${fileSize} bytes)`,
      severity: "info",
    })
  }

  async logDataAccess(userId: string, username: string, resource: string): Promise<void> {
    await this.log({
      userId,
      username,
      action: "ACCESS",
      resource,
      details: `Accessed ${resource}`,
      severity: "info",
    })
  }

  async logDataDeletion(userId: string, username: string, resource: string): Promise<void> {
    await this.log({
      userId,
      username,
      action: "DELETE",
      resource,
      details: `Deleted ${resource}`,
      severity: "warning",
    })
  }

  async logSecurityEvent(userId: string, username: string, event: string, ipAddress?: string): Promise<void> {
    await this.log({
      userId,
      username,
      action: "SECURITY",
      resource: "SYSTEM",
      details: event,
      ipAddress,
      severity: "critical",
    })
  }

  async logSystemChange(userId: string, username: string, change: string): Promise<void> {
    await this.log({
      userId,
      username,
      action: "CONFIGURE",
      resource: "SYSTEM",
      details: change,
      severity: "warning",
    })
  }

  getLogs(filters?: { userId?: string; action?: string; severity?: string; startDate?: number }): ActivityLog[] {
    let filtered = [...this.logs]

    if (filters?.userId) {
      filtered = filtered.filter((log) => log.userId === filters.userId)
    }
    if (filters?.action) {
      filtered = filtered.filter((log) => log.action === filters.action)
    }
    if (filters?.severity) {
      filtered = filtered.filter((log) => log.severity === filters.severity)
    }
    if (filters?.startDate) {
      filtered = filtered.filter((log) => log.timestamp >= filters.startDate!)
    }

    return filtered.sort((a, b) => b.timestamp - a.timestamp)
  }
}

export const auditLogger = new AuditLogger()
