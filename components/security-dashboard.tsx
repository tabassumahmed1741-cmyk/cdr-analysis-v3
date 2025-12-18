"use client"

import { useState, useEffect } from "react"
import { Shield, AlertTriangle, Activity, Database, Download, RefreshCw, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { ActivityLog } from "@/lib/admin-types"
import type { BackupInfo } from "@/lib/backup/backup-manager"

export default function SecurityDashboard() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [backups, setBackups] = useState<BackupInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [logsRes, backupsRes] = await Promise.all([fetch("/api/audit/logs"), fetch("/api/backup/list")])

      if (logsRes.ok) {
        const data = await logsRes.json()
        setLogs(data.logs || [])
      }

      if (backupsRes.ok) {
        const data = await backupsRes.json()
        setBackups(data.backups || [])
      }
    } catch (error) {
      console.error("[v0] Failed to fetch security data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreateBackup = async () => {
    try {
      const response = await fetch("/api/backup/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "manual" }),
      })
      if (response.ok) {
        fetchData()
      }
    } catch (error) {
      console.error("[v0] Failed to create backup:", error)
    }
  }

  const getSeverityColor = (severity: ActivityLog["severity"]) => {
    switch (severity) {
      case "critical":
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "error":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20"
      case "warning":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20"
      default:
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
    }
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  const recentLogs = logs.slice(0, 10)
  const criticalLogs = logs.filter((log) => log.severity === "critical" || log.severity === "error")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Security & Backup Dashboard</h2>
          <p className="text-muted-foreground">Monitor system security and manage backups</p>
        </div>
        <Button onClick={fetchData} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Security Status</p>
              <p className="text-xl font-bold text-green-500">Secure</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Critical Events</p>
              <p className="text-xl font-bold text-foreground">{criticalLogs.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Activities</p>
              <p className="text-xl font-bold text-foreground">{logs.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-5 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Backups</p>
              <p className="text-xl font-bold text-foreground">{backups.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Logs */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Recent Activity Logs</h3>
              </div>
              <Badge variant="secondary">{logs.length} total</Badge>
            </div>
          </div>

          <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
            {recentLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-muted/30 transition">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getSeverityColor(log.severity)} variant="outline">
                        {log.severity}
                      </Badge>
                      <span className="text-sm font-medium text-foreground">{log.action}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>User: {log.username}</span>
                  <span>•</span>
                  <span>Resource: {log.resource}</span>
                  {log.ipAddress && (
                    <>
                      <span>•</span>
                      <span>IP: {log.ipAddress}</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Backups */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">System Backups</h3>
              </div>
              <Button size="sm" onClick={handleCreateBackup}>
                <Download className="w-4 h-4 mr-2" />
                Create Backup
              </Button>
            </div>
          </div>

          <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
            {backups.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No backups available</p>
              </div>
            ) : (
              backups.map((backup) => (
                <div key={backup.id} className="p-4 hover:bg-muted/30 transition">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="capitalize">
                          {backup.type}
                        </Badge>
                        <Badge
                          variant={
                            backup.status === "completed"
                              ? "default"
                              : backup.status === "failed"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {backup.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {backup.status === "completed" ? formatBytes(backup.size) : "Processing..."}
                      </p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{new Date(backup.startTime).toLocaleDateString()}</p>
                      <p>{new Date(backup.startTime).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  {backup.status === "completed" && (
                    <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                      <Download className="w-4 h-4 mr-2" />
                      Restore
                    </Button>
                  )}
                  {backup.error && (
                    <div className="mt-2 p-2 bg-destructive/10 rounded text-xs text-destructive">{backup.error}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center gap-2 mb-6">
          <Lock className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Security Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm">Rate Limiting</p>
              <Badge variant="default">Enabled</Badge>
            </div>
            <p className="text-xs text-muted-foreground">100 requests per minute per user</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm">Data Encryption</p>
              <Badge variant="default">Active</Badge>
            </div>
            <p className="text-xs text-muted-foreground">AES-256-GCM encryption enabled</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm">Auto Backup</p>
              <Badge variant="default">Scheduled</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Daily incremental backups at 2:00 AM</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm">Audit Logging</p>
              <Badge variant="default">Enabled</Badge>
            </div>
            <p className="text-xs text-muted-foreground">All activities tracked and logged</p>
          </div>
        </div>
      </div>
    </div>
  )
}
