"use client"
import { useState } from "react"
import { AlertCircle, XCircle, Info, Download, RefreshCw, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import type { DataCleaningReport, ValidationResult } from "@/lib/validation-types"

interface DataValidationPanelProps {
  report: DataCleaningReport
  onCleanData?: (actions: string[]) => void
  onDownloadReport?: () => void
}

export default function DataValidationPanel({ report, onCleanData, onDownloadReport }: DataValidationPanelProps) {
  const [selectedActions, setSelectedActions] = useState<string[]>([])
  const [showDetails, setShowDetails] = useState<string | null>(null)

  const totalIssues = report.issues.reduce((sum, issue) => sum + issue.count, 0)
  const issueTypes = new Set(report.issues.map((i) => i.issueType))

  const handleActionToggle = (action: string) => {
    setSelectedActions((prev) => (prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action]))
  }

  const getIssueIcon = (type: ValidationResult["issueType"]) => {
    switch (type) {
      case "duplicate":
        return <AlertCircle className="w-4 h-4 text-amber-500" />
      case "missing":
        return <XCircle className="w-4 h-4 text-red-500" />
      case "invalid_format":
        return <AlertCircle className="w-4 h-4 text-orange-500" />
      case "inconsistent":
        return <Info className="w-4 h-4 text-blue-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getDataQualityScore = () => {
    const totalCells = report.totalRows * report.totalColumns
    const issueCount = totalIssues
    const score = Math.max(0, Math.round(((totalCells - issueCount) / totalCells) * 100))
    return score
  }

  const qualityScore = getDataQualityScore()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Data Validation Report</h2>
          <p className="text-sm text-muted-foreground">
            {report.totalRows.toLocaleString()} rows × {report.totalColumns} columns
          </p>
        </div>
        <Button onClick={onDownloadReport} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Download Report
        </Button>
      </div>

      {/* Quality Score Card */}
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Data Quality Score</h3>
            <p className="text-sm text-muted-foreground">Overall data integrity assessment</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-primary">{qualityScore}%</div>
            <p className="text-xs text-muted-foreground">{totalIssues.toLocaleString()} issues found</p>
          </div>
        </div>
        <Progress value={qualityScore} className="h-2" />
      </div>

      {/* Issue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duplicates</p>
              <p className="text-xl font-bold text-foreground">
                {report.issues.filter((i) => i.issueType === "duplicate").reduce((sum, i) => sum + i.count, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Missing</p>
              <p className="text-xl font-bold text-foreground">
                {report.issues.filter((i) => i.issueType === "missing").reduce((sum, i) => sum + i.count, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Invalid</p>
              <p className="text-xl font-bold text-foreground">
                {report.issues.filter((i) => i.issueType === "invalid_format").reduce((sum, i) => sum + i.count, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Info className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Inconsistent</p>
              <p className="text-xl font-bold text-foreground">
                {report.issues.filter((i) => i.issueType === "inconsistent").reduce((sum, i) => sum + i.count, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Column Analysis */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Column Analysis</h3>
        <div className="space-y-3">
          {report.columns.map((column) => (
            <div key={column.name} className="border border-border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-foreground">{column.name}</h4>
                    <Badge variant="secondary" className="text-xs">
                      {column.dataType}
                    </Badge>
                    {column.nullable && (
                      <Badge variant="outline" className="text-xs">
                        Nullable
                      </Badge>
                    )}
                    {column.unique && (
                      <Badge variant="outline" className="text-xs">
                        Unique
                      </Badge>
                    )}
                  </div>
                  {column.detectedFormat && (
                    <p className="text-xs text-muted-foreground mt-1">Format: {column.detectedFormat}</p>
                  )}
                </div>
                <div className="text-right text-sm">
                  <p className="text-muted-foreground">
                    {column.validRows}/{column.totalRows} valid
                  </p>
                  {column.nullCount > 0 && <p className="text-red-500 text-xs">{column.nullCount} null</p>}
                </div>
              </div>

              {/* Sample Values */}
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-1">Sample values:</p>
                <div className="flex flex-wrap gap-2">
                  {column.sampleValues.slice(0, 3).map((value, idx) => (
                    <span key={idx} className="text-xs bg-muted px-2 py-1 rounded">
                      {String(value)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Validation Issues */}
      {report.issues.length > 0 && (
        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Validation Issues</h3>
          <div className="space-y-3">
            {report.issues.map((issue, idx) => (
              <div key={idx} className="border border-border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  {getIssueIcon(issue.issueType)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{issue.columnName}</h4>
                      <Badge variant="outline" className="text-xs capitalize">
                        {issue.issueType.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{issue.description}</p>
                    {issue.suggestedFix && (
                      <p className="text-xs text-primary mt-1">Suggestion: {issue.suggestedFix}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">{issue.count} rows</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cleaning Actions */}
      {report.issues.length > 0 && onCleanData && (
        <div className="bg-card rounded-xl p-6 border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Data Cleaning Actions</h3>
          </div>

          <div className="space-y-3 mb-4">
            {issueTypes.has("duplicate") && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Checkbox
                  id="remove_duplicates"
                  checked={selectedActions.includes("remove_duplicates")}
                  onCheckedChange={() => handleActionToggle("remove_duplicates")}
                />
                <label htmlFor="remove_duplicates" className="flex-1 cursor-pointer">
                  <p className="font-medium text-sm">Remove Duplicate Rows</p>
                  <p className="text-xs text-muted-foreground">Delete exact duplicate entries</p>
                </label>
              </div>
            )}

            {report.columns.some((c) => c.dataType === "phone") && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Checkbox
                  id="standardize_phone"
                  checked={selectedActions.includes("standardize_phone")}
                  onCheckedChange={() => handleActionToggle("standardize_phone")}
                />
                <label htmlFor="standardize_phone" className="flex-1 cursor-pointer">
                  <p className="font-medium text-sm">Standardize Phone Numbers</p>
                  <p className="text-xs text-muted-foreground">Convert all to +91XXXXXXXXXX format</p>
                </label>
              </div>
            )}

            {report.columns.some((c) => c.dataType === "date" || c.dataType === "datetime") && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Checkbox
                  id="standardize_dates"
                  checked={selectedActions.includes("standardize_dates")}
                  onCheckedChange={() => handleActionToggle("standardize_dates")}
                />
                <label htmlFor="standardize_dates" className="flex-1 cursor-pointer">
                  <p className="font-medium text-sm">Standardize Date Formats</p>
                  <p className="text-xs text-muted-foreground">Convert all dates to ISO 8601 format</p>
                </label>
              </div>
            )}

            {issueTypes.has("invalid_format") && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Checkbox
                  id="remove_invalid"
                  checked={selectedActions.includes("remove_invalid")}
                  onCheckedChange={() => handleActionToggle("remove_invalid")}
                />
                <label htmlFor="remove_invalid" className="flex-1 cursor-pointer">
                  <p className="font-medium text-sm">Remove Invalid Rows</p>
                  <p className="text-xs text-muted-foreground">Delete rows with invalid data formats</p>
                </label>
              </div>
            )}
          </div>

          <Button
            onClick={() => onCleanData(selectedActions)}
            disabled={selectedActions.length === 0}
            className="w-full"
            size="lg"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Apply Cleaning Actions ({selectedActions.length} selected)
          </Button>
        </div>
      )}

      {/* Data Preview */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Data Preview (First 10 Rows)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {report.columns.map((col) => (
                  <th key={col.name} className="text-left p-2 font-semibold text-foreground">
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.rawDataSample.map((row, idx) => (
                <tr key={idx} className="border-b border-border hover:bg-muted/50">
                  {report.columns.map((col) => (
                    <td key={col.name} className="p-2 text-muted-foreground">
                      {row[col.name] != null ? (
                        String(row[col.name])
                      ) : (
                        <span className="text-red-500 text-xs">null</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
