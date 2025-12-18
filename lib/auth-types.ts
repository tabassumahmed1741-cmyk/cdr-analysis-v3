export type UserRole = "police_station" | "admin"

export interface User {
  id: string
  username: string
  role: UserRole
  stationId?: string
  stationName?: string
  loginTime: number
}

export interface Session {
  user: User
  token: string
  expiresAt: number
}

// Admin credentials (hidden)
export const ADMIN_USERNAME = "rifat_admin"
export const ADMIN_PASSWORD = "admin123"
export const DEFAULT_PASSWORD = "admin123"
