export interface PoliceStation {
  id: string
  name: string
  code: string
  district: string
  state: string
  address: string
  phone: string
  email: string
  isActive: boolean
  createdAt: number
  updatedAt: number
}

export interface StationUser {
  id: string
  username: string
  stationId: string
  stationName: string
  role: "station_admin" | "analyst" | "viewer"
  permissions: Permission[]
  isActive: boolean
  lastLogin?: number
  createdAt: number
}

export type Permission =
  | "upload_data"
  | "view_analysis"
  | "export_reports"
  | "manage_cases"
  | "delete_data"
  | "configure_tools"

export interface SystemConfig {
  id: string
  category: "upload" | "analysis" | "security" | "general"
  key: string
  value: any
  description: string
  updatedBy: string
  updatedAt: number
}

export interface ActivityLog {
  id: string
  userId: string
  username: string
  action: string
  resource: string
  details: string
  ipAddress?: string
  timestamp: number
  severity: "info" | "warning" | "error" | "critical"
}
