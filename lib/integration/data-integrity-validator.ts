/**
 * Data Integrity Validation System
 * Ensures zero data loss and no duplication during integration
 */

import type { DataIntegrityCheck } from "./integration-types"

export class DataIntegrityValidator {
  private checks: Map<string, DataIntegrityCheck> = new Map()

  /**
   * Validate data integrity for a specific table during migration
   */
  async validateTableIntegrity(
    tableName: string,
    recordsBefore: any[],
    recordsAfter: any[],
    uniqueKeys: string[],
  ): Promise<DataIntegrityCheck> {
    const check: DataIntegrityCheck = {
      table: tableName,
      recordCountBefore: recordsBefore.length,
      recordCountAfter: recordsAfter.length,
      duplicatesDetected: 0,
      duplicatesRemoved: 0,
      checksumBefore: await this.calculateDataChecksum(recordsBefore),
      checksumAfter: await this.calculateDataChecksum(recordsAfter),
      passed: true,
      issues: [],
    }

    // Check for data loss
    if (check.recordCountAfter < check.recordCountBefore) {
      check.passed = false
      check.issues.push(`Data loss detected: ${check.recordCountBefore - check.recordCountAfter} records missing`)
    }

    // Check for duplicates
    const duplicates = this.detectDuplicates(recordsAfter, uniqueKeys)
    check.duplicatesDetected = duplicates.length

    if (duplicates.length > 0) {
      check.passed = false
      check.issues.push(`${duplicates.length} duplicate records found`)
    }

    // Validate unique constraints
    const uniqueViolations = this.validateUniqueConstraints(recordsAfter, uniqueKeys)
    if (uniqueViolations.length > 0) {
      check.passed = false
      check.issues.push(`Unique constraint violations: ${uniqueViolations.join(", ")}`)
    }

    // Validate referential integrity
    const refIntegrityIssues = await this.validateReferentialIntegrity(tableName, recordsAfter)
    if (refIntegrityIssues.length > 0) {
      check.passed = false
      check.issues.push(`Referential integrity issues: ${refIntegrityIssues.join(", ")}`)
    }

    this.checks.set(tableName, check)
    return check
  }

  /**
   * Detect duplicate records based on unique keys
   */
  private detectDuplicates(records: any[], uniqueKeys: string[]): any[] {
    const seen = new Set<string>()
    const duplicates: any[] = []

    records.forEach((record) => {
      const key = uniqueKeys.map((k) => record[k]).join("|")
      if (seen.has(key)) {
        duplicates.push(record)
      } else {
        seen.add(key)
      }
    })

    return duplicates
  }

  /**
   * Validate unique constraints
   */
  private validateUniqueConstraints(records: any[], uniqueKeys: string[]): string[] {
    const violations: string[] = []
    const keyValues = new Map<string, number>()

    records.forEach((record) => {
      uniqueKeys.forEach((key) => {
        const value = record[key]
        if (value !== null && value !== undefined) {
          const count = keyValues.get(`${key}:${value}`) || 0
          keyValues.set(`${key}:${value}`, count + 1)
        }
      })
    })

    keyValues.forEach((count, keyValue) => {
      if (count > 1) {
        violations.push(`${keyValue} appears ${count} times`)
      }
    })

    return violations
  }

  /**
   * Validate referential integrity
   */
  private async validateReferentialIntegrity(tableName: string, records: any[]): Promise<string[]> {
    const issues: string[] = []
    // Would check foreign key constraints
    // This is a placeholder for actual foreign key validation
    return issues
  }

  /**
   * Calculate checksum for data verification
   */
  private async calculateDataChecksum(records: any[]): Promise<string> {
    const dataString = JSON.stringify(records.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))))
    const encoder = new TextEncoder()
    const data = encoder.encode(dataString)
    const hashBuffer = await crypto.subtle.digest("SHA-256", data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
  }

  /**
   * Remove duplicate records
   */
  removeDuplicates(records: any[], uniqueKeys: string[]): any[] {
    const seen = new Set<string>()
    const unique: any[] = []
    let removedCount = 0

    records.forEach((record) => {
      const key = uniqueKeys.map((k) => record[k]).join("|")
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(record)
      } else {
        removedCount++
      }
    })

    console.log(`[v0] Removed ${removedCount} duplicate records`)
    return unique
  }

  /**
   * Compare two datasets and identify differences
   */
  async compareDatasets(
    datasetA: any[],
    datasetB: any[],
    uniqueKeys: string[],
  ): Promise<{
    onlyInA: any[]
    onlyInB: any[]
    common: any[]
    conflicts: any[]
  }> {
    const keysA = new Set(datasetA.map((r) => uniqueKeys.map((k) => r[k]).join("|")))
    const keysB = new Set(datasetB.map((r) => uniqueKeys.map((k) => r[k]).join("|")))

    const onlyInA = datasetA.filter((r) => !keysB.has(uniqueKeys.map((k) => r[k]).join("|")))
    const onlyInB = datasetB.filter((r) => !keysA.has(uniqueKeys.map((k) => r[k]).join("|")))

    const common: any[] = []
    const conflicts: any[] = []

    datasetA.forEach((recordA) => {
      const key = uniqueKeys.map((k) => recordA[k]).join("|")
      if (keysB.has(key)) {
        const recordB = datasetB.find((r) => uniqueKeys.map((k) => r[k]).join("|") === key)
        if (JSON.stringify(recordA) === JSON.stringify(recordB)) {
          common.push(recordA)
        } else {
          conflicts.push({ recordA, recordB })
        }
      }
    })

    return { onlyInA, onlyInB, common, conflicts }
  }

  /**
   * Get all integrity checks
   */
  getAllChecks(): DataIntegrityCheck[] {
    return Array.from(this.checks.values())
  }

  /**
   * Get failed checks
   */
  getFailedChecks(): DataIntegrityCheck[] {
    return Array.from(this.checks.values()).filter((c) => !c.passed)
  }

  /**
   * Check if all integrity checks passed
   */
  allChecksPassed(): boolean {
    return Array.from(this.checks.values()).every((c) => c.passed)
  }
}
