export interface SessionState {
  sessionId: string
  userId: string
  uploadedFiles: FileMetadata[]
  fileMappings: Record<string, unknown>
  analysisConfig: Record<string, unknown>
  progressData: Record<string, unknown>
  partialResults: Record<string, unknown>
  currentStep: string
  lastSaved: number
}

export interface FileMetadata {
  fileId: string
  originalName: string
  fileType: string
  fileSize: number
  rowCount?: number
  columnCount?: number
  uploadedAt: number
  isPersisted: boolean
}

export interface AnalysisState {
  analysisType: string
  progress: number
  results: unknown
  intermediateData: unknown
  isRunning: boolean
  currentStage?: string
  startedAt?: number
  completedAt?: number
}

class PersistenceService {
  private STORAGE_KEYS = {
    SESSION_STATE: "rtf_session_state",
    UPLOADED_FILES: "rtf_uploaded_files",
    ANALYSIS_PROGRESS: "rtf_analysis_progress",
    USER_PREFERENCES: "rtf_user_prefs",
  }

  private EXPIRY_DAYS = 7

  // Save data to localStorage with expiry
  saveToLocalStorage<T>(key: string, data: T): boolean {
    try {
      const expiryTime = Date.now() + this.EXPIRY_DAYS * 24 * 60 * 60 * 1000
      localStorage.setItem(
        key,
        JSON.stringify({
          data,
          timestamp: Date.now(),
          expires: expiryTime,
        }),
      )
      return true
    } catch (error) {
      console.error("[v0] LocalStorage save failed:", error)
      return false
    }
  }

  // Load data from localStorage with expiry check
  loadFromLocalStorage<T>(key: string): T | null {
    try {
      const stored = localStorage.getItem(key)
      if (!stored) return null

      const parsed = JSON.parse(stored)

      // Check if expired
      if (parsed.expires && Date.now() > parsed.expires) {
        localStorage.removeItem(key)
        return null
      }

      return parsed.data as T
    } catch (error) {
      console.error("[v0] LocalStorage load failed:", error)
      return null
    }
  }

  // Save session state
  saveSessionState(sessionId: string, state: Partial<SessionState>): void {
    const sessions = this.loadFromLocalStorage<Record<string, SessionState>>(this.STORAGE_KEYS.SESSION_STATE) || {}
    sessions[sessionId] = {
      ...sessions[sessionId],
      ...state,
      sessionId,
      lastSaved: Date.now(),
    } as SessionState

    this.saveToLocalStorage(this.STORAGE_KEYS.SESSION_STATE, sessions)

    // Also save to server if available
    this.saveToServer(sessionId, state).catch((err) => {
      console.error("[v0] Server save failed:", err)
    })
  }

  // Load session state
  loadSessionState(sessionId: string): SessionState | null {
    const sessions = this.loadFromLocalStorage<Record<string, SessionState>>(this.STORAGE_KEYS.SESSION_STATE) || {}
    return sessions[sessionId] || null
  }

  // Clear session data (only on explicit reset)
  clearSessionState(sessionId: string): void {
    const sessions = this.loadFromLocalStorage<Record<string, SessionState>>(this.STORAGE_KEYS.SESSION_STATE) || {}
    delete sessions[sessionId]
    this.saveToLocalStorage(this.STORAGE_KEYS.SESSION_STATE, sessions)

    // Also clear from server
    this.clearFromServer(sessionId).catch((err) => {
      console.error("[v0] Server clear failed:", err)
    })
  }

  // Save analysis state
  saveAnalysisState(sessionId: string, analysisType: string, state: Partial<AnalysisState>): void {
    const key = `analysis_${sessionId}_${analysisType}`
    const currentState = this.loadFromLocalStorage<AnalysisState>(key) || ({} as AnalysisState)

    const updatedState = {
      ...currentState,
      ...state,
      analysisType,
    }

    this.saveToLocalStorage(key, updatedState)
  }

  // Load analysis state
  loadAnalysisState(sessionId: string, analysisType: string): AnalysisState | null {
    const key = `analysis_${sessionId}_${analysisType}`
    return this.loadFromLocalStorage<AnalysisState>(key)
  }

  // Save to server (API call)
  private async saveToServer(sessionId: string, state: Partial<SessionState>): Promise<void> {
    try {
      const response = await fetch("/api/session/state/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          state_data: state,
        }),
      })

      if (!response.ok) {
        throw new Error("Server save failed")
      }
    } catch (error) {
      // Fail silently, localStorage is still available
      console.warn("[v0] Server persistence unavailable, using localStorage only")
    }
  }

  // Clear from server
  private async clearFromServer(sessionId: string): Promise<void> {
    try {
      await fetch(`/api/session/reset/${sessionId}`, {
        method: "POST",
      })
    } catch (error) {
      console.warn("[v0] Server clear failed:", error)
    }
  }

  // Get all sessions for current user
  getAllSessions(): Record<string, SessionState> {
    return this.loadFromLocalStorage<Record<string, SessionState>>(this.STORAGE_KEYS.SESSION_STATE) || {}
  }

  // Clean up expired sessions
  cleanupExpiredSessions(): void {
    const sessions = this.getAllSessions()
    const now = Date.now()
    const expiryTime = this.EXPIRY_DAYS * 24 * 60 * 60 * 1000

    Object.keys(sessions).forEach((sessionId) => {
      const session = sessions[sessionId]
      if (now - session.lastSaved > expiryTime) {
        delete sessions[sessionId]
      }
    })

    this.saveToLocalStorage(this.STORAGE_KEYS.SESSION_STATE, sessions)
  }
}

// Export singleton instance
export const persistenceService = new PersistenceService()
