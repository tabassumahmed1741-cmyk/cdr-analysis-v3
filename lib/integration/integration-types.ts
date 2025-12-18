/**
 * Integration & Data Integrity System
 * Developer: Rifat Ahmed (01760502222)
 *
 * Types and interfaces for project file integration with data integrity assurance
 */

export interface BackupMetadata {
  id: string
  timestamp: Date
  type: "full" | "incremental" | "pre-integration"
  source: "website-a" | "website-b" | "merged"
  size: number
  checksum: string
  verified: boolean
  components: {
    codebase: boolean
    database: boolean
    media: boolean
    configs: boolean
  }
}

export interface EnvironmentCompatibility {
  framework: {
    name: string
    version: string
    compatible: boolean
  }
  runtime: {
    name: string
    version: string
    compatible: boolean
  }
  database: {
    engine: string
    version: string
    compatible: boolean
  }
  dependencies: Array<{
    name: string
    versionA: string
    versionB: string
    conflict: boolean
    resolution?: string
  }>
}

export interface ConflictDetection {
  type: "route" | "table" | "api" | "namespace" | "id" | "config"
  severity: "critical" | "high" | "medium" | "low"
  sourceA: string
  sourceB: string
  description: string
  autoResolvable: boolean
  suggestedResolution?: string
}

export interface MergeRule {
  id: string
  conflictType: string
  strategy: "rename" | "merge" | "keep-a" | "keep-b" | "manual"
  namespace?: string
  priority: number
}

export interface DataIntegrityCheck {
  table: string
  recordCountBefore: number
  recordCountAfter: number
  duplicatesDetected: number
  duplicatesRemoved: number
  checksumBefore: string
  checksumAfter: string
  passed: boolean
  issues: string[]
}

export interface IntegrationLog {
  id: string
  timestamp: Date
  phase: "backup" | "analysis" | "merge" | "validation" | "deployment"
  action: string
  status: "success" | "warning" | "error"
  details: string
  userId: string
}

export interface IntegrationStatus {
  id: string
  startTime: Date
  endTime?: Date
  currentPhase: string
  progress: number
  conflictsDetected: number
  conflictsResolved: number
  backupCreated: boolean
  rollbackAvailable: boolean
  canProceed: boolean
  logs: IntegrationLog[]
}
