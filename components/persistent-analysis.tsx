"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { persistenceService } from "@/lib/persistence-service"
import type { AnalysisState } from "@/lib/persistence-service"
import { Play, Pause, RotateCcw, CheckCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface PersistentAnalysisProps {
  sessionId: string
  analysisType: string
  onAnalysisComplete?: (results: unknown) => void
  children?: React.ReactNode
}

export default function PersistentAnalysis({
  sessionId,
  analysisType,
  onAnalysisComplete,
  children,
}: PersistentAnalysisProps) {
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    analysisType,
    progress: 0,
    results: null,
    intermediateData: null,
    isRunning: false,
  })
  const [hasRestoredState, setHasRestoredState] = useState(false)

  // Load previous analysis state on mount
  useEffect(() => {
    const loadSavedState = async () => {
      const savedState = persistenceService.loadAnalysisState(sessionId, analysisType)

      if (savedState) {
        setAnalysisState(savedState)
        setHasRestoredState(true)

        // If analysis was complete, trigger callback
        if (savedState.results && savedState.progress === 100) {
          onAnalysisComplete?.(savedState.results)
        }
      }
    }

    loadSavedState()
  }, [sessionId, analysisType])

  // Auto-save analysis state
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      persistenceService.saveAnalysisState(sessionId, analysisType, analysisState)
    }, 1000)

    return () => clearTimeout(saveTimeout)
  }, [analysisState, sessionId, analysisType])

  const startAnalysis = async () => {
    setAnalysisState((prev) => ({
      ...prev,
      isRunning: true,
      startedAt: Date.now(),
    }))

    // Simulate analysis progress
    // In real implementation, this would connect to actual analysis backend
    const interval = setInterval(() => {
      setAnalysisState((prev) => {
        if (prev.progress >= 100) {
          clearInterval(interval)
          const results = { completed: true, analysisType }
          onAnalysisComplete?.(results)
          return {
            ...prev,
            progress: 100,
            isRunning: false,
            results,
            completedAt: Date.now(),
          }
        }

        return {
          ...prev,
          progress: Math.min(prev.progress + 5, 100),
          currentStage: getStageForProgress(prev.progress + 5),
        }
      })
    }, 500)
  }

  const pauseAnalysis = () => {
    setAnalysisState((prev) => ({ ...prev, isRunning: false }))
  }

  const resetAnalysis = () => {
    if (window.confirm("Are you sure you want to reset the analysis? All progress will be lost.")) {
      setAnalysisState({
        analysisType,
        progress: 0,
        results: null,
        intermediateData: null,
        isRunning: false,
      })
      setHasRestoredState(false)
    }
  }

  const getStageForProgress = (progress: number): string => {
    if (progress < 20) return "Initializing..."
    if (progress < 40) return "Processing data..."
    if (progress < 60) return "Analyzing patterns..."
    if (progress < 80) return "Generating insights..."
    if (progress < 100) return "Finalizing results..."
    return "Complete"
  }

  return (
    <div className="space-y-6">
      {/* Restored State Banner */}
      {hasRestoredState && analysisState.progress > 0 && analysisState.progress < 100 && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-foreground">Progress Restored</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Your analysis progress has been restored from a previous session ({analysisState.progress}% complete)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Complete Banner */}
      {analysisState.results && analysisState.progress === 100 && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-foreground">Analysis Complete</h4>
              <p className="text-sm text-muted-foreground mt-1">Your analysis results are ready and have been saved</p>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Controls */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {analysisType
                .split("_")
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" ")}{" "}
              Analysis
            </h3>
            {analysisState.currentStage && (
              <p className="text-sm text-muted-foreground mt-1">{analysisState.currentStage}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!analysisState.isRunning && analysisState.progress < 100 && (
              <Button onClick={startAnalysis}>
                <Play className="w-4 h-4 mr-2" />
                {analysisState.progress > 0 ? "Resume" : "Start"} Analysis
              </Button>
            )}
            {analysisState.isRunning && (
              <Button variant="outline" onClick={pauseAnalysis}>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
            )}
            {analysisState.progress > 0 && (
              <Button variant="outline" onClick={resetAnalysis}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {analysisState.progress > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold text-primary">{analysisState.progress}%</span>
            </div>
            <Progress value={analysisState.progress} className="h-2" />
            {analysisState.isRunning && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analysis in progress...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Analysis Results or Children */}
      {children}
    </div>
  )
}
