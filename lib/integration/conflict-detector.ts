/**
 * Conflict Detection Engine
 * Identifies conflicts before merging to prevent data loss and duplication
 */

import type { ConflictDetection, EnvironmentCompatibility } from "./integration-types"

export class ConflictDetector {
  private conflicts: ConflictDetection[] = []

  /**
   * Check environment compatibility between two projects
   */
  async checkEnvironmentCompatibility(projectA: any, projectB: any): Promise<EnvironmentCompatibility> {
    const compatibility: EnvironmentCompatibility = {
      framework: {
        name: projectA.framework || "Next.js",
        version: projectA.frameworkVersion || "16.0.0",
        compatible: projectA.framework === projectB.framework,
      },
      runtime: {
        name: "Node.js",
        version: projectA.nodeVersion || "20.x",
        compatible: true,
      },
      database: {
        engine: projectA.database || "PostgreSQL",
        version: projectA.databaseVersion || "15",
        compatible: projectA.database === projectB.database,
      },
      dependencies: await this.compareDependencies(projectA, projectB),
    }

    return compatibility
  }

  private async compareDependencies(projectA: any, projectB: any): Promise<any[]> {
    // Compare package.json dependencies
    const depsA = projectA.dependencies || {}
    const depsB = projectB.dependencies || {}
    const conflicts: any[] = []

    for (const pkg in depsA) {
      if (depsB[pkg] && depsA[pkg] !== depsB[pkg]) {
        conflicts.push({
          name: pkg,
          versionA: depsA[pkg],
          versionB: depsB[pkg],
          conflict: true,
          resolution: this.resolveVersionConflict(depsA[pkg], depsB[pkg]),
        })
      }
    }

    return conflicts
  }

  private resolveVersionConflict(versionA: string, versionB: string): string {
    // Use the higher version
    return versionA >= versionB ? versionA : versionB
  }

  /**
   * Detect route conflicts
   */
  async detectRouteConflicts(routesA: string[], routesB: string[]): Promise<void> {
    const duplicates = routesA.filter((route) => routesB.includes(route))

    duplicates.forEach((route) => {
      this.conflicts.push({
        type: "route",
        severity: "high",
        sourceA: `Website A: ${route}`,
        sourceB: `Website B: ${route}`,
        description: `Route "${route}" exists in both projects`,
        autoResolvable: true,
        suggestedResolution: `Rename to /a${route} and /b${route} or use namespace prefix`,
      })
    })
  }

  /**
   * Detect database table conflicts
   */
  async detectTableConflicts(tablesA: string[], tablesB: string[]): Promise<void> {
    const duplicates = tablesA.filter((table) => tablesB.includes(table))

    duplicates.forEach((table) => {
      this.conflicts.push({
        type: "table",
        severity: "critical",
        sourceA: `Website A: ${table}`,
        sourceB: `Website B: ${table}`,
        description: `Table "${table}" exists in both databases`,
        autoResolvable: false,
        suggestedResolution: `Rename to ${table}_a and ${table}_b, or merge with data deduplication`,
      })
    })
  }

  /**
   * Detect API endpoint conflicts
   */
  async detectAPIConflicts(apisA: string[], apisB: string[]): Promise<void> {
    const duplicates = apisA.filter((api) => apisB.includes(api))

    duplicates.forEach((api) => {
      this.conflicts.push({
        type: "api",
        severity: "high",
        sourceA: `Website A: ${api}`,
        sourceB: `Website B: ${api}`,
        description: `API endpoint "${api}" exists in both projects`,
        autoResolvable: true,
        suggestedResolution: `Use API versioning: /api/v1/a${api} and /api/v1/b${api}`,
      })
    })
  }

  /**
   * Detect configuration conflicts
   */
  async detectConfigConflicts(configA: Record<string, any>, configB: Record<string, any>): Promise<void> {
    const keysA = Object.keys(configA)
    const keysB = Object.keys(configB)
    const duplicates = keysA.filter((key) => keysB.includes(key) && configA[key] !== configB[key])

    duplicates.forEach((key) => {
      this.conflicts.push({
        type: "config",
        severity: "medium",
        sourceA: `${key}: ${configA[key]}`,
        sourceB: `${key}: ${configB[key]}`,
        description: `Configuration key "${key}" has different values`,
        autoResolvable: true,
        suggestedResolution: `Rename to ${key}_A and ${key}_B`,
      })
    })
  }

  /**
   * Get all detected conflicts
   */
  getConflicts(): ConflictDetection[] {
    return this.conflicts
  }

  /**
   * Get conflicts by severity
   */
  getConflictsBySeverity(severity: "critical" | "high" | "medium" | "low"): ConflictDetection[] {
    return this.conflicts.filter((c) => c.severity === severity)
  }

  /**
   * Check if any critical conflicts exist
   */
  hasCriticalConflicts(): boolean {
    return this.conflicts.some((c) => c.severity === "critical")
  }

  /**
   * Clear all conflicts
   */
  clearConflicts(): void {
    this.conflicts = []
  }
}
