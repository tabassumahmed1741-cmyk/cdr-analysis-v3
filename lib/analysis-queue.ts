import type { AnalysisJob, AnalysisProgress, AnalysisQueueStatus } from "./analysis-types"
import { CONFIG } from "./config"

export class AnalysisQueue {
  private queue: AnalysisJob[] = []
  private processing: Map<string, AnalysisJob> = new Map()
  private completed: Map<string, AnalysisJob> = new Map()
  private workers: Set<string> = new Set()
  private maxWorkers: number = CONFIG.MAX_PARALLEL_ANALYSES
  private progressCallbacks: Map<string, (progress: AnalysisProgress) => void> = new Map()

  generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substring(7)}`
  }

  async addJob(job: Omit<AnalysisJob, "id" | "status" | "progress" | "createdAt">): Promise<string> {
    const jobId = this.generateJobId()
    const newJob: AnalysisJob = {
      ...job,
      id: jobId,
      status: "queued",
      progress: 0,
      createdAt: Date.now(),
    }

    // Add to queue based on priority
    const insertIndex = this.queue.findIndex((j) => j.priority < newJob.priority)
    if (insertIndex === -1) {
      this.queue.push(newJob)
    } else {
      this.queue.splice(insertIndex, 0, newJob)
    }

    console.log("[v0] Job", jobId, "added to queue. Position:", this.queue.length)

    // Try to process immediately if workers available
    this.processNext()

    return jobId
  }

  private async processNext(): Promise<void> {
    // Check if we can start more jobs
    if (this.processing.size >= this.maxWorkers || this.queue.length === 0) {
      return
    }

    const job = this.queue.shift()
    if (!job) return

    job.status = "processing"
    job.startedAt = Date.now()
    job.progress = 0
    this.processing.set(job.id, job)

    const workerId = `worker_${this.workers.size + 1}`
    this.workers.add(workerId)

    console.log("[v0] Starting job", job.id, "on worker", workerId)

    // Process job asynchronously
    this.executeJob(job, workerId)
      .then((result) => {
        job.status = "completed"
        job.progress = 100
        job.completedAt = Date.now()
        job.processingTime = job.completedAt - (job.startedAt || job.createdAt)
        job.result = result

        this.processing.delete(job.id)
        this.completed.set(job.id, job)
        this.workers.delete(workerId)

        console.log("[v0] Job", job.id, "completed in", job.processingTime, "ms")

        // Notify progress
        this.notifyProgress(job.id, {
          jobId: job.id,
          status: "completed",
          progress: 100,
          currentStep: "Complete",
          message: "Analysis completed successfully",
        })

        // Process next job
        this.processNext()
      })
      .catch((error) => {
        job.status = "failed"
        job.error = error instanceof Error ? error.message : "Unknown error"
        job.completedAt = Date.now()

        this.processing.delete(job.id)
        this.completed.set(job.id, job)
        this.workers.delete(workerId)

        console.error("[v0] Job", job.id, "failed:", error)

        // Notify progress
        this.notifyProgress(job.id, {
          jobId: job.id,
          status: "failed",
          progress: job.progress,
          currentStep: "Error",
          message: error instanceof Error ? error.message : "Analysis failed",
        })

        // Process next job
        this.processNext()
      })
  }

  private async executeJob(job: AnalysisJob, workerId: string): Promise<any> {
    console.log("[v0] Executing", job.analysisType, "analysis for job", job.id)

    // Simulate analysis progress
    const steps = [
      { progress: 10, step: "Initializing", duration: 500 },
      { progress: 30, step: "Loading data", duration: 1000 },
      { progress: 50, step: "Processing records", duration: 2000 },
      { progress: 70, step: "Analyzing patterns", duration: 1500 },
      { progress: 90, step: "Generating results", duration: 1000 },
      { progress: 100, step: "Finalizing", duration: 500 },
    ]

    for (const { progress, step, duration } of steps) {
      // Check if job was cancelled
      if (job.status === "cancelled") {
        throw new Error("Job cancelled by user")
      }

      job.progress = progress
      this.notifyProgress(job.id, {
        jobId: job.id,
        status: "processing",
        progress,
        currentStep: step,
        message: `${step}...`,
        estimatedTimeRemaining: ((100 - progress) / 100) * 3000,
      })

      await new Promise((resolve) => setTimeout(resolve, duration))
    }

    // Call actual analysis API
    const result = await this.performAnalysis(job)
    return result
  }

  private async performAnalysis(job: AnalysisJob): Promise<any> {
    // Make API call to analysis endpoint
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: job.id,
        fileId: job.fileId,
        analysisType: job.analysisType,
        parameters: job.parameters,
      }),
    })

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`)
    }

    return await response.json()
  }

  getJob(jobId: string): AnalysisJob | undefined {
    return this.queue.find((j) => j.id === jobId) || this.processing.get(jobId) || this.completed.get(jobId)
  }

  getUserJobs(userId: string): AnalysisJob[] {
    const allJobs = [...this.queue, ...Array.from(this.processing.values()), ...Array.from(this.completed.values())]
    return allJobs.filter((j) => j.userId === userId)
  }

  pauseJob(jobId: string): boolean {
    const job = this.processing.get(jobId)
    if (job) {
      job.status = "paused"
      return true
    }
    return false
  }

  resumeJob(jobId: string): boolean {
    const job = this.getJob(jobId)
    if (job && job.status === "paused") {
      job.status = "queued"
      this.queue.push(job)
      this.processNext()
      return true
    }
    return false
  }

  cancelJob(jobId: string): boolean {
    // Remove from queue
    const queueIndex = this.queue.findIndex((j) => j.id === jobId)
    if (queueIndex !== -1) {
      const job = this.queue.splice(queueIndex, 1)[0]
      job.status = "cancelled"
      this.completed.set(jobId, job)
      return true
    }

    // Cancel processing job
    const job = this.processing.get(jobId)
    if (job) {
      job.status = "cancelled"
      return true
    }

    return false
  }

  getQueueStatus(): AnalysisQueueStatus {
    const allJobs = [...this.queue, ...Array.from(this.processing.values()), ...Array.from(this.completed.values())]

    const completedJobs = Array.from(this.completed.values()).filter((j) => j.status === "completed")
    const averageProcessingTime =
      completedJobs.length > 0
        ? completedJobs.reduce((sum, j) => sum + (j.processingTime || 0), 0) / completedJobs.length
        : 0

    return {
      totalJobs: allJobs.length,
      queuedJobs: this.queue.length,
      processingJobs: this.processing.size,
      completedJobs: Array.from(this.completed.values()).filter((j) => j.status === "completed").length,
      failedJobs: Array.from(this.completed.values()).filter((j) => j.status === "failed").length,
      activeWorkers: this.workers.size,
      averageProcessingTime,
    }
  }

  onProgress(jobId: string, callback: (progress: AnalysisProgress) => void): void {
    this.progressCallbacks.set(jobId, callback)
  }

  offProgress(jobId: string): void {
    this.progressCallbacks.delete(jobId)
  }

  private notifyProgress(jobId: string, progress: AnalysisProgress): void {
    const callback = this.progressCallbacks.get(jobId)
    if (callback) {
      callback(progress)
    }
  }
}

// Singleton instance
export const analysisQueue = new AnalysisQueue()
