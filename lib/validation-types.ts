export type DataType =
  | "string"
  | "number"
  | "date"
  | "time"
  | "datetime"
  | "phone"
  | "id"
  | "location"
  | "boolean"
  | "unknown"

export type ValidationIssue = "duplicate" | "missing" | "invalid_format" | "inconsistent" | "out_of_range"

export interface ColumnMetadata {
  name: string
  originalName: string
  dataType: DataType
  nullable: boolean
  unique: boolean
  sampleValues: any[]
  totalRows: number
  validRows: number
  nullCount: number
  uniqueCount: number
  detectedFormat?: string
}

export interface ValidationResult {
  columnName: string
  issueType: ValidationIssue
  rowIndices: number[]
  count: number
  description: string
  suggestedFix?: string
}

export interface DataCleaningReport {
  fileId: string
  fileName: string
  totalRows: number
  totalColumns: number
  columns: ColumnMetadata[]
  issues: ValidationResult[]
  cleanedData?: any[]
  rawDataSample: any[]
  cleanedDataSample: any[]
  cleaningActions: CleaningAction[]
  timestamp: number
}

export interface CleaningAction {
  type: "remove_duplicates" | "fill_missing" | "standardize_format" | "remove_invalid" | "normalize"
  columnName: string
  description: string
  affectedRows: number
}

export interface ColumnMapping {
  originalName: string
  mappedName: string
  dataType: DataType
  format?: string
  required: boolean
}
