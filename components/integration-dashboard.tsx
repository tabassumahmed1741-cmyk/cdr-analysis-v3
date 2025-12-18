"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Database,
  Shield,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck,
  Server,
  HardDrive,
} from "lucide-react"
import type { IntegrationStatus, ConflictDetection, DataIntegrityCheck } from "@/lib/integration/integration-types"

/**
 * Integration Dashboard Component
 * Developer: Rifat Ahmed (01760502222)
 *
 * Manages project file integration with zero data loss guarantee
 */
export function IntegrationDashboard() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null)
  const [conflicts, setConflicts] = useState<ConflictDetection[]>([])
  const [integrityChecks, setIntegrityChecks] = useState<DataIntegrityCheck[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const startIntegration = async () => {
    setIsRunning(true)

    try {
      const response = await fetch("/api/integration/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectA: { name: "Website A" },
          projectB: { name: "Website B" },
          mergeRules: [],
        }),
      })

      const data = await response.json()
      setStatus(data.status)
    } catch (error) {
      console.error("Integration failed:", error)
    } finally {
      setIsRunning(false)
    }
  }

  const loadConflicts = async () => {
    const response = await fetch("/api/integration/conflicts")
    const data = await response.json()
    setConflicts(data.conflicts)
  }

  const loadIntegrityChecks = async () => {
    const response = await fetch("/api/integration/integrity")
    const data = await response.json()
    setIntegrityChecks(data.checks)
  }

  useEffect(() => {
    loadConflicts()
    loadIntegrityChecks()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Integration Dashboard</h2>
          <p className="text-muted-foreground">Project File Integration with Zero Data Loss Guarantee</p>
          <p className="text-sm text-muted-foreground mt-1">Developer: Rifat Ahmed | Contact: 01760502222</p>
        </div>
        <Button onClick={startIntegration} disabled={isRunning} size="lg">
          {isRunning ? "Integration Running..." : "Start Integration"}
        </Button>
      </div>

      {/* Status Overview */}
      {status && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitMerge className="h-5 w-5" />
              Integration Status
            </CardTitle>
            <CardDescription>
              Current Phase: {status.currentPhase} | Progress: {status.progress}%
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={status.progress} className="h-2" />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Backup Status</p>
                <div className="flex items-center gap-2">
                  {status.backupCreated ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Clock className="h-4 w-4 text-yellow-500" />
                  )}
                  <span className="font-medium">{status.backupCreated ? "Created" : "Pending"}</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Conflicts</p>
                <p className="text-2xl font-bold">
                  {status.conflictsResolved}/{status.conflictsDetected}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Rollback</p>
                <div className="flex items-center gap-2">
                  {status.rollbackAvailable ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="font-medium">{status.rollbackAvailable ? "Available" : "N/A"}</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Can Proceed</p>
                <div className="flex items-center gap-2">
                  {status.canProceed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className="font-medium">{status.canProceed ? "Yes" : "No"}</span>
                </div>
              </div>
            </div>

            {/* Integration Logs */}
            <div className="mt-4">
              <h4 className="text-sm font-semibold mb-2">Recent Activity</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {status.logs
                  .slice(-5)
                  .reverse()
                  .map((log) => (
                    <div key={log.id} className="flex items-start gap-2 text-sm p-2 rounded bg-muted/50">
                      {log.status === "success" && <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />}
                      {log.status === "warning" && <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />}
                      {log.status === "error" && <XCircle className="h-4 w-4 text-red-500 mt-0.5" />}
                      <div className="flex-1">
                        <p className="font-medium">{log.action}</p>
                        <p className="text-muted-foreground">{log.details}</p>
                        <p className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="conflicts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="conflicts">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Conflicts ({conflicts.length})
          </TabsTrigger>
          <TabsTrigger value="integrity">
            <Shield className="h-4 w-4 mr-2" />
            Data Integrity
          </TabsTrigger>
          <TabsTrigger value="backup">
            <HardDrive className="h-4 w-4 mr-2" />
            Backups
          </TabsTrigger>
          <TabsTrigger value="guide">
            <FileCheck className="h-4 w-4 mr-2" />
            Integration Guide
          </TabsTrigger>
        </TabsList>

        {/* Conflicts Tab */}
        <TabsContent value="conflicts" className="space-y-4">
          {conflicts.length === 0 ? (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>No Conflicts Detected</AlertTitle>
              <AlertDescription>All systems are compatible and ready for integration.</AlertDescription>
            </Alert>
          ) : (
            conflicts.map((conflict, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Badge
                          variant={
                            conflict.severity === "critical"
                              ? "destructive"
                              : conflict.severity === "high"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {conflict.severity}
                        </Badge>
                        {conflict.type.toUpperCase()} Conflict
                      </CardTitle>
                      <CardDescription className="mt-2">{conflict.description}</CardDescription>
                    </div>
                    {conflict.autoResolvable && (
                      <Badge variant="outline" className="text-green-600">
                        Auto-resolvable
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Source A</p>
                      <p className="text-sm text-muted-foreground">{conflict.sourceA}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Source B</p>
                      <p className="text-sm text-muted-foreground">{conflict.sourceB}</p>
                    </div>
                  </div>

                  {conflict.suggestedResolution && (
                    <Alert>
                      <AlertTitle>Suggested Resolution</AlertTitle>
                      <AlertDescription>{conflict.suggestedResolution}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Data Integrity Tab */}
        <TabsContent value="integrity" className="space-y-4">
          {integrityChecks.length === 0 ? (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>No Integrity Checks Run</AlertTitle>
              <AlertDescription>Start the integration process to run data integrity checks.</AlertDescription>
            </Alert>
          ) : (
            integrityChecks.map((check, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Table: {check.table}
                    </CardTitle>
                    <Badge variant={check.passed ? "default" : "destructive"}>
                      {check.passed ? "Passed" : "Failed"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Records Before</p>
                      <p className="text-2xl font-bold">{check.recordCountBefore}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Records After</p>
                      <p className="text-2xl font-bold">{check.recordCountAfter}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duplicates Detected</p>
                      <p className="text-2xl font-bold text-yellow-600">{check.duplicatesDetected}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duplicates Removed</p>
                      <p className="text-2xl font-bold text-green-600">{check.duplicatesRemoved}</p>
                    </div>
                  </div>

                  {check.issues.length > 0 && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Issues Detected</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                          {check.issues.map((issue, i) => (
                            <li key={i}>{issue}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="text-xs text-muted-foreground">
                    <p>Checksum Before: {check.checksumBefore.substring(0, 16)}...</p>
                    <p>Checksum After: {check.checksumAfter.substring(0, 16)}...</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Backup Tab */}
        <TabsContent value="backup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup Management</CardTitle>
              <CardDescription>Pre-integration backups for safe rollback</CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <HardDrive className="h-4 w-4" />
                <AlertTitle>Automatic Backup</AlertTitle>
                <AlertDescription>
                  Full backups are automatically created before any integration operation. Includes codebase, database,
                  media files, and configurations.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integration Guide Tab */}
        <TabsContent value="guide" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integration Procedure</CardTitle>
              <CardDescription>Step-by-step guide for zero data loss integration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      1
                    </span>
                    Pre-Integration Requirements
                  </h4>
                  <ul className="ml-8 mt-2 list-disc space-y-1 text-sm text-muted-foreground">
                    <li>Full backup of both websites (codebase, database, media, configs)</li>
                    <li>Environment alignment (framework, runtime, database versions)</li>
                    <li>Unique identification audit (primary keys, UUIDs, indexes)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      2
                    </span>
                    Codebase Merging
                  </h4>
                  <ul className="ml-8 mt-2 list-disc space-y-1 text-sm text-muted-foreground">
                    <li>Merge frontend and backend with namespace separation</li>
                    <li>Refactor conflicting routes, controllers, and services</li>
                    <li>Standardize directory structure and naming conventions</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      3
                    </span>
                    Database Integration
                  </h4>
                  <ul className="ml-8 mt-2 list-disc space-y-1 text-sm text-muted-foreground">
                    <li>Map all tables and schemas from both systems</li>
                    <li>Apply unique constraints and checksum comparison</li>
                    <li>Use conflict-resolution rules for data migration</li>
                    <li>Run migration scripts in staging environment first</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      4
                    </span>
                    Data Deduplication
                  </h4>
                  <ul className="ml-8 mt-2 list-disc space-y-1 text-sm text-muted-foreground">
                    <li>Detect duplicates using primary/foreign/composite keys</li>
                    <li>Validate record counts before and after migration</li>
                    <li>Log all merge actions and decisions</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      5
                    </span>
                    Testing & Deployment
                  </h4>
                  <ul className="ml-8 mt-2 list-disc space-y-1 text-sm text-muted-foreground">
                    <li>Functional testing of all features from both websites</li>
                    <li>Data integrity validation (no missing or duplicate records)</li>
                    <li>Performance and security testing</li>
                    <li>Deploy to staging first, then production after validation</li>
                  </ul>
                </div>
              </div>

              <Alert>
                <Server className="h-4 w-4" />
                <AlertTitle>Developer Contact</AlertTitle>
                <AlertDescription>
                  Developer: Rifat Ahmed | Contact: 01760502222
                  <br />
                  For technical support and integration assistance.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
