export const CONFIG = {
  // API Keys (server-side only)
  UNWIRED_API_KEY: process.env.UNWIRED_API_TOKEN || process.env.UNWIRED_TOKEN || "pk.0b2d67c56a132924f9191cb9336bfb11",

  // Upload Configuration
  MAX_FILE_SIZE: 10 * 1024 * 1024 * 1024, // 10 GB
  CHUNK_SIZE: 5 * 1024 * 1024, // 5 MB chunks
  SUPPORTED_FORMATS: [".csv", ".xlsx", ".xls", ".txt", ".json", ".sql", ".rtf"],

  // Session Configuration
  SESSION_EXPIRY: 7 * 24 * 60 * 60 * 1000, // 7 days
  MAX_CONCURRENT_UPLOADS: 5,

  // Analysis Configuration
  ANALYSIS_TIMEOUT: 60 * 60 * 1000, // 1 hour
  MAX_PARALLEL_ANALYSES: 3,

  // Security
  RATE_LIMIT_REQUESTS: 100,
  RATE_LIMIT_WINDOW: 60 * 1000, // 1 minute

  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || "default-encryption-key-change-in-production",
} as const

export type FileFormat = ".csv" | ".xlsx" | ".xls" | ".txt" | ".json" | ".sql" | ".rtf"
