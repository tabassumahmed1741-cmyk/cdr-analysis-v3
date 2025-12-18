"use client"

import { useState, useEffect, useCallback } from "react"
import { Play, Pause, X, CheckCircle, AlertCircle, Clock, Loader2, BarChart3, Activity, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { AnalysisJob, AnalysisQueueStatus } from "@/lib/analysis-types"

interface AnalysisQueueManagerProps {
  userId: string
  onJobComplete?: (jobId: string, result: any) => void
}

export default function AnalysisQueueManager({ userId, onJobComplete }: AnalysisQueueManagerProps) {
  const [jobs, setJobs] = useState<AnalysisJob[]>([])
  const [queueStatus, setQueueStatus] = useState<AnalysisQueueStatus | null>(null)
  const [expandedJob, setExpandedJob] = useState<string | null>(null)

  // Fetch jobs and queue status
  const fetchData = useCallback(async () => {
    try {
      const [jobsRes, statusRes] = await Promise.all([
        fetch(`/api/analysis/jobs?userId=${userId}`),
        fetch("/api/analysis/status"),
      ])

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json()
        setJobs(jobsData.jobs || [])

        // Check for newly completed jobs
        jobsData.jobs?.forEach((job: AnalysisJob) => {
          if (job.status === "completed" && job.result && onJobComplete) {
            onJobComplete(job.id, job.result)
          }
        })
      }

      if (statusRes.ok) {
        const statusData = await statusRes.json()
        setQueueStatus(statusData.status)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch analysis data:", error)
    }
  }, [userId, onJobComplete])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 2000) // Poll every 2 seconds
    return () => clearInterval(interval)
  }, [fetchData])

  const handlePause = async (jobId: string) => {
    try {
      const res = await fetch("/api/analysis/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      })
      if (res.ok) fetchData()
    } catch (error) {
      console.error("[v0] Failed to pause job:", error)
    }
  }

  const handleResume = async (jobId: string) => {
    try {
      const res = await fetch("/api/analysis/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      })
      if (res.ok) fetchData()
    } catch (error) {
      console.error("[v0] Failed to resume job:", error)
    }
  }

  const handleCancel = async (jobId: string) => {
    try {
      const res = await fetch("/api/analysis/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      })
      if (res.ok) fetchData()
    } catch (error) {
      console.error("[v0] Failed to cancel job:", error)
    }
  }

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ${seconds % 60}s`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ${minutes % 60}m`
  }

  const getStatusIcon = (status: AnalysisJob["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "failed":
        return <AlertCircle className="w-5 h-5 text-destructive" />
      case "processing":
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />
      case "paused":
        return <Pause className="w-5 h-5 text-amber-500" />
      case "queued":
        return <Clock className="w-5 h-5 text-muted-foreground" />
      default:
        return <Activity className="w-5 h-5 text-muted-foreground" />
    }
  }

  const getStatusColor = (status: AnalysisJob["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "failed":
        return "bg-destructive/10 text-destructive border-destructive/20"
      case "processing":
        return "bg-primary/10 text-primary border-primary/20"
      case "paused":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20"
      case "queued":
        return "bg-muted text-muted-foreground border-border"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  if (jobs.length === 0 && !queueStatus) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No analysis jobs running</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Queue Status Overview */}
      {queueStatus && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Jobs</p>
                <p className="text-2xl font-bold text-foreground">{queueStatus.totalJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Queued</p>
                <p className="text-2xl font-bold text-foreground">{queueStatus.queuedJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Processing</p>
                <p className="text-2xl font-bold text-foreground">{queueStatus.processingJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground">{queueStatus.completedJobs}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Jobs List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-foreground">Analysis Jobs</h3>
        {jobs.map((job) => (
          <div key={job.id} className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Job Header */}
            <div className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {getStatusIcon(job.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground truncate">{job.fileName}</h4>
                      <Badge variant="outline" className="text-xs capitalize">
                        {job.analysisType.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Job ID: {job.id.substring(0, 16)}...</p>
                    {job.processingTime && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Processing time: {formatTime(job.processingTime)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(job.status)}>{job.status}</Badge>

                  {/* Action Buttons */}
                  {job.status === "processing" && (
                    <Button size="sm" variant="outline" onClick={() => handlePause(job.id)}>
                      <Pause className="w-4 h-4" />
                    </Button>
                  )}
                  {job.status === "paused" && (
                    <Button size="sm" variant="outline" onClick={() => handleResume(job.id)}>
                      <Play className="w-4 h-4" />
                    </Button>
                  )}
                  {(job.status === "queued" || job.status === "processing" || job.status === "paused") && (
                    <Button size="sm" variant="outline" onClick={() => handleCancel(job.id)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {(job.status === "processing" || job.status === "queued") && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {job.status === "processing" ? "Processing..." : "Waiting in queue..."}
                    </span>
                    <span className="font-medium text-foreground">{Math.round(job.progress)}%</span>
                  </div>
                  <Progress value={job.progress} className="h-2" />
                  {job.estimatedTime && (
                    <p className="text-xs text-muted-foreground">
                      Estimated time remaining: {formatTime(job.estimatedTime)}
                    </p>
                  )}
                </div>
              )}

              {/* Error Message */}
              {job.status === "failed" && job.error && (
                <div className="mt-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <p className="text-sm text-destructive">{job.error}</p>
                </div>
              )}

              {/* Success Message */}
              {job.status === "completed" && (
                <div className="mt-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <p className="text-sm text-green-600">Analysis completed successfully</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Performance Stats */}
      {queueStatus && queueStatus.averageProcessingTime > 0 && (
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Average Processing Time</p>
              <p className="text-lg font-semibold text-foreground">{formatTime(queueStatus.averageProcessingTime)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
