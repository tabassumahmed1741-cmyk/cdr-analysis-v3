import type { ColumnMetadata, ValidationResult, DataCleaningReport, DataType, CleaningAction } from "./validation-types"

type DataRow = Record<string, unknown>

export class DataValidator {
  private data: DataRow[]
  private columnMetadata: Map<string, ColumnMetadata> = new Map()

  constructor(data: DataRow[]) {
    this.data = data
  }

  async analyze(): Promise<DataCleaningReport> {
    const startTime = Date.now()

    // Detect columns and data types
    await this.detectColumns()

    // Validate data
    const issues = await this.validateData()

    // Generate report
    const report: DataCleaningReport = {
      fileId: `report_${Date.now()}`,
      fileName: "uploaded_file",
      totalRows: this.data.length,
      totalColumns: this.columnMetadata.size,
      columns: Array.from(this.columnMetadata.values()),
      issues,
      rawDataSample: this.data.slice(0, 10),
      cleanedDataSample: [],
      cleaningActions: [],
      timestamp: Date.now(),
    }

    console.log("[v0] Validation completed in", Date.now() - startTime, "ms")
    return report
  }

  private async detectColumns(): Promise<void> {
    if (this.data.length === 0) return

    const firstRow = this.data[0]
    const columnNames = Object.keys(firstRow)

    for (const columnName of columnNames) {
      const values = this.data.map((row) => row[columnName])
      const nonNullValues = values.filter((v) => v != null && v !== "")

      const metadata: ColumnMetadata = {
        name: columnName,
        originalName: columnName,
        dataType: this.detectDataType(nonNullValues),
        nullable: values.length !== nonNullValues.length,
        unique: new Set(nonNullValues).size === nonNullValues.length,
        sampleValues: nonNullValues.slice(0, 5),
        totalRows: values.length,
        validRows: nonNullValues.length,
        nullCount: values.length - nonNullValues.length,
        uniqueCount: new Set(nonNullValues).size,
      }

      // Detect format for specific types
      if (metadata.dataType === "date" || metadata.dataType === "datetime") {
        metadata.detectedFormat = this.detectDateFormat(nonNullValues[0])
      } else if (metadata.dataType === "phone") {
        metadata.detectedFormat = this.detectPhoneFormat(nonNullValues[0])
      }

      this.columnMetadata.set(columnName, metadata)
    }
  }

  private detectDataType(values: unknown[]): DataType {
    if (values.length === 0) return "unknown"

    const sample = values.slice(0, 100)

    // Check for phone numbers (Indian format)
    if (sample.every((v) => this.isPhoneNumber(v))) return "phone"

    // Check for dates
    if (sample.every((v) => this.isDate(v))) return "date"

    // Check for datetime
    if (sample.every((v) => this.isDateTime(v))) return "datetime"

    // Check for time
    if (sample.every((v) => this.isTime(v))) return "time"

    // Check for numbers
    if (sample.every((v) => !isNaN(Number.parseFloat(String(v))) && isFinite(Number(v)))) return "number"

    // Check for boolean
    if (sample.every((v) => ["true", "false", "yes", "no", "1", "0"].includes(String(v).toLowerCase())))
      return "boolean"

    // Check for location coordinates
    if (sample.every((v) => this.isLocation(v))) return "location"

    // Check for IDs (IMEI, IMSI, etc.)
    if (sample.every((v) => this.isID(v))) return "id"

    return "string"
  }

  private isPhoneNumber(value: unknown): boolean {
    const str = String(value).replace(/[\s\-()]/g, "")
    // Indian phone numbers: 10 digits starting with 6-9
    return /^[6-9]\d{9}$/.test(str)
  }

  private isDate(value: unknown): boolean {
    const date = new Date(String(value))
    return !isNaN(date.getTime()) && String(value).length < 20
  }

  private isDateTime(value: unknown): boolean {
    const date = new Date(String(value))
    return !isNaN(date.getTime()) && String(value).includes(":")
  }

  private isTime(value: unknown): boolean {
    return /^\d{1,2}:\d{2}(:\d{2})?(\s?[AP]M)?$/i.test(String(value))
  }

  private isLocation(value: unknown): boolean {
    const str = String(value)
    // Check for lat,lng format
    return /^-?\d+\.?\d*,\s?-?\d+\.?\d*$/.test(str)
  }

  private isID(value: unknown): boolean {
    const str = String(value)
    // IMEI: 15 digits, IMSI: 15 digits
    return /^\d{15}$/.test(str)
  }

  private detectDateFormat(value: unknown): string {
    const str = String(value)
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return "YYYY-MM-DD"
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return "DD/MM/YYYY"
    if (/^\d{2}-\d{2}-\d{4}$/.test(str)) return "DD-MM-YYYY"
    return "Unknown"
  }

  private detectPhoneFormat(value: unknown): string {
    const str = String(value)
    if (/^\+91\d{10}$/.test(str)) return "+91XXXXXXXXXX"
    if (/^\d{10}$/.test(str)) return "XXXXXXXXXX"
    return "Unknown"
  }

  private async validateData(): Promise<ValidationResult[]> {
    const issues: ValidationResult[] = []

    for (const [columnName, metadata] of this.columnMetadata) {
      // Check for duplicates
      if (metadata.uniqueCount < metadata.validRows) {
        const duplicates = this.findDuplicates(columnName)
        if (duplicates.length > 0) {
          issues.push({
            columnName,
            issueType: "duplicate",
            rowIndices: duplicates,
            count: duplicates.length,
            description: `Found ${duplicates.length} duplicate values`,
            suggestedFix: "Remove duplicate rows or mark as separate entities",
          })
        }
      }

      // Check for missing values
      if (metadata.nullCount > 0) {
        const missingIndices = this.findMissingValues(columnName)
        issues.push({
          columnName,
          issueType: "missing",
          rowIndices: missingIndices,
          count: metadata.nullCount,
          description: `${metadata.nullCount} missing values (${((metadata.nullCount / metadata.totalRows) * 100).toFixed(1)}%)`,
          suggestedFix: "Fill with default value, interpolate, or remove rows",
        })
      }

      // Check for invalid formats
      const invalidRows = this.findInvalidFormat(columnName, metadata.dataType)
      if (invalidRows.length > 0) {
        issues.push({
          columnName,
          issueType: "invalid_format",
          rowIndices: invalidRows,
          count: invalidRows.length,
          description: `${invalidRows.length} values don't match expected format`,
          suggestedFix: `Convert to ${metadata.dataType} format`,
        })
      }

      // Check for inconsistencies
      const inconsistentRows = this.findInconsistencies(columnName, metadata.dataType)
      if (inconsistentRows.length > 0) {
        issues.push({
          columnName,
          issueType: "inconsistent",
          rowIndices: inconsistentRows,
          count: inconsistentRows.length,
          description: `${inconsistentRows.length} values are inconsistent`,
          suggestedFix: "Standardize format across all values",
        })
      }
    }

    return issues
  }

  private findDuplicates(columnName: string): number[] {
    const valueMap = new Map<any, number[]>()
    const duplicateIndices: number[] = []

    this.data.forEach((row, index) => {
      const value = row[columnName]
      if (value != null && value !== "") {
        const indices = valueMap.get(value) || []
        indices.push(index)
        valueMap.set(value, indices)
      }
    })

    valueMap.forEach((indices) => {
      if (indices.length > 1) {
        duplicateIndices.push(...indices.slice(1))
      }
    })

    return duplicateIndices
  }

  private findMissingValues(columnName: string): number[] {
    return this.data
      .map((row, index) => ({ value: row[columnName], index }))
      .filter(({ value }) => value == null || value === "")
      .map(({ index }) => index)
  }

  private findInvalidFormat(columnName: string, dataType: DataType): number[] {
    const invalidIndices: number[] = []

    this.data.forEach((row, index) => {
      const value = row[columnName]
      if (value == null || value === "") return

      let isValid = true
      switch (dataType) {
        case "phone":
          isValid = this.isPhoneNumber(value)
          break
        case "date":
          isValid = this.isDate(value)
          break
        case "number":
          isValid = !isNaN(Number.parseFloat(String(value)))
          break
        case "id":
          isValid = this.isID(value)
          break
      }

      if (!isValid) {
        invalidIndices.push(index)
      }
    })

    return invalidIndices
  }

  private findInconsistencies(columnName: string, dataType: DataType): number[] {
    const inconsistentIndices: number[] = []

    if (dataType === "phone") {
      const formats = new Set<string>()
      this.data.forEach((row, index) => {
        const value = row[columnName]
        if (value != null && value !== "") {
          const format = this.detectPhoneFormat(value)
          formats.add(format)
        }
      })

      if (formats.size > 1) {
        // Mark rows with less common format
        const formatCounts = new Map<string, number>()
        this.data.forEach((row) => {
          const value = row[columnName]
          if (value != null && value !== "") {
            const format = this.detectPhoneFormat(value)
            formatCounts.set(format, (formatCounts.get(format) || 0) + 1)
          }
        })

        const mostCommonFormat = Array.from(formatCounts.entries()).reduce((a, b) => (a[1] > b[1] ? a : b))[0]

        this.data.forEach((row, index) => {
          const value = row[columnName]
          if (value != null && value !== "") {
            const format = this.detectPhoneFormat(value)
            if (format !== mostCommonFormat) {
              inconsistentIndices.push(index)
            }
          }
        })
      }
    }

    return inconsistentIndices
  }

  async cleanData(actions: string[]): Promise<{ data: DataRow[]; report: CleaningAction[] }> {
    let cleanedData = [...this.data]
    const report: CleaningAction[] = []

    if (actions.includes("remove_duplicates")) {
      const originalLength = cleanedData.length
      cleanedData = this.removeDuplicates(cleanedData)
      report.push({
        type: "remove_duplicates",
        columnName: "all",
        description: "Removed duplicate rows",
        affectedRows: originalLength - cleanedData.length,
      })
    }

    if (actions.includes("standardize_phone")) {
      for (const [columnName, metadata] of this.columnMetadata) {
        if (metadata.dataType === "phone") {
          const affected = this.standardizePhoneNumbers(cleanedData, columnName)
          report.push({
            type: "standardize_format",
            columnName,
            description: "Standardized phone number format",
            affectedRows: affected,
          })
        }
      }
    }

    if (actions.includes("standardize_dates")) {
      for (const [columnName, metadata] of this.columnMetadata) {
        if (metadata.dataType === "date" || metadata.dataType === "datetime") {
          const affected = this.standardizeDates(cleanedData, columnName)
          report.push({
            type: "standardize_format",
            columnName,
            description: "Standardized date format to ISO 8601",
            affectedRows: affected,
          })
        }
      }
    }

    if (actions.includes("remove_invalid")) {
      const originalLength = cleanedData.length
      cleanedData = this.removeInvalidRows(cleanedData)
      report.push({
        type: "remove_invalid",
        columnName: "all",
        description: "Removed rows with invalid data",
        affectedRows: originalLength - cleanedData.length,
      })
    }

    return { data: cleanedData, report }
  }

  private removeDuplicates(data: DataRow[]): DataRow[] {
    const seen = new Set()
    return data.filter((row) => {
      const key = JSON.stringify(row)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  private standardizePhoneNumbers(data: DataRow[], columnName: string): number {
    let affected = 0
    data.forEach((row) => {
      const value = row[columnName]
      if (value != null && value !== "") {
        const cleaned = String(value).replace(/[\s\-()]/g, "")
        if (cleaned.length === 10 && !cleaned.startsWith("+91")) {
          row[columnName] = `+91${cleaned}`
          affected++
        } else if (cleaned.startsWith("+91")) {
          row[columnName] = cleaned
        }
      }
    })
    return affected
  }

  private standardizeDates(data: DataRow[], columnName: string): number {
    let affected = 0
    data.forEach((row) => {
      const value = row[columnName]
      if (value != null && value !== "") {
        const date = new Date(String(value))
        if (!isNaN(date.getTime())) {
          row[columnName] = date.toISOString()
          affected++
        }
      }
    })
    return affected
  }

  private removeInvalidRows(data: DataRow[]): DataRow[] {
    return data.filter((row) => {
      for (const [columnName, metadata] of this.columnMetadata) {
        const value = row[columnName]
        if (value == null || value === "") continue

        let isValid = true
        switch (metadata.dataType) {
          case "phone":
            isValid = this.isPhoneNumber(value)
            break
          case "date":
            isValid = this.isDate(value)
            break
          case "number":
            isValid = !isNaN(Number.parseFloat(String(value)))
            break
        }

        if (!isValid) return false
      }
      return true
    })
  }
}
