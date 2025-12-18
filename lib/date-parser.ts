// Universal date/time parser supporting multiple formats

export interface ParsedDateTime {
  date: string // ISO format YYYY-MM-DD
  time: string // HH:mm:ss format
  timestamp: number // Unix timestamp
  original: string
}

// Common date patterns for auto-detection
const DATE_PATTERNS = [
  // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  { regex: /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/, order: "dmy" },
  // MM/DD/YYYY
  { regex: /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/, order: "mdy" },
  // YYYY-MM-DD or YYYY/MM/DD
  { regex: /^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/, order: "ymd" },
  // YYYYMMDD
  { regex: /^(\d{4})(\d{2})(\d{2})$/, order: "ymd" },
  // DD MMM YYYY or DD-MMM-YYYY
  { regex: /^(\d{1,2})[\s-]([A-Za-z]{3})[\s-](\d{4})$/i, order: "dmy", monthName: true },
  // MMM DD, YYYY
  { regex: /^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/i, order: "mdy", monthName: true },
]

const TIME_PATTERNS = [
  // HH:mm:ss
  { regex: /^(\d{1,2}):(\d{2}):(\d{2})$/, is24hr: true },
  // HH:mm
  { regex: /^(\d{1,2}):(\d{2})$/, is24hr: true },
  // HH:mm:ss AM/PM
  { regex: /^(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)$/i, is24hr: false },
  // HH:mm AM/PM
  { regex: /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i, is24hr: false },
  // HHmmss
  { regex: /^(\d{2})(\d{2})(\d{2})$/, is24hr: true },
]

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
}

export function parseDateTime(dateStr: string, timeStr?: string, format = "auto"): ParsedDateTime {
  const original = timeStr ? `${dateStr} ${timeStr}` : dateStr

  // Handle combined date-time strings
  let datePart = dateStr.trim()
  let timePart = timeStr?.trim() || ""

  // If no time provided, check if dateStr contains both
  if (!timePart && datePart.includes(" ")) {
    const parts = datePart.split(/\s+/)
    // Try to find time portion
    const timeIdx = parts.findIndex((p) => /^\d{1,2}:\d{2}/.test(p) || /^\d{6}$/.test(p))
    if (timeIdx >= 0) {
      timePart = parts.slice(timeIdx).join(" ")
      datePart = parts.slice(0, timeIdx).join(" ")
    }
  }

  // Parse date
  let year = 0,
    month = 0,
    day = 0

  if (format !== "auto" && !format.includes("auto")) {
    // Use specific format
    const parsed = parseWithFormat(datePart, format)
    if (parsed) {
      year = parsed.year
      month = parsed.month
      day = parsed.day
    }
  } else {
    // Auto-detect format
    const parsed = autoParseDate(datePart)
    if (parsed) {
      year = parsed.year
      month = parsed.month
      day = parsed.day
    }
  }

  // Parse time
  let hours = 0,
    minutes = 0,
    seconds = 0
  if (timePart) {
    const parsedTime = parseTime(timePart)
    if (parsedTime) {
      hours = parsedTime.hours
      minutes = parsedTime.minutes
      seconds = parsedTime.seconds
    }
  }

  // Build ISO date string
  const isoDate = `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`
  const isoTime = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`

  // Calculate timestamp
  const timestamp = new Date(`${isoDate}T${isoTime}`).getTime()

  return {
    date: isoDate,
    time: isoTime,
    timestamp: isNaN(timestamp) ? 0 : timestamp,
    original,
  }
}

function autoParseDate(dateStr: string): { year: number; month: number; day: number } | null {
  // Handle Excel serial date numbers
  if (/^\d+$/.test(dateStr) && Number.parseInt(dateStr) > 10000 && Number.parseInt(dateStr) < 100000) {
    const excelDate = Number.parseInt(dateStr)
    const jsDate = excelSerialToDate(excelDate)
    return {
      year: jsDate.getFullYear(),
      month: jsDate.getMonth() + 1,
      day: jsDate.getDate(),
    }
  }

  // Try ISO format first (YYYY-MM-DD)
  const isoMatch = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (isoMatch) {
    return {
      year: Number.parseInt(isoMatch[1]),
      month: Number.parseInt(isoMatch[2]),
      day: Number.parseInt(isoMatch[3]),
    }
  }

  // Try YYYYMMDD
  const compactMatch = dateStr.match(/^(\d{4})(\d{2})(\d{2})/)
  if (compactMatch) {
    return {
      year: Number.parseInt(compactMatch[1]),
      month: Number.parseInt(compactMatch[2]),
      day: Number.parseInt(compactMatch[3]),
    }
  }

  // Try DD/MM/YYYY or DD-MM-YYYY (prefer DMY for non-US locales)
  const dmyMatch = dateStr.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (dmyMatch) {
    const first = Number.parseInt(dmyMatch[1])
    const second = Number.parseInt(dmyMatch[2])
    const year = Number.parseInt(dmyMatch[3])

    // Determine if DD/MM or MM/DD based on values
    if (first > 12) {
      // Must be DD/MM
      return { year, month: second, day: first }
    } else if (second > 12) {
      // Must be MM/DD
      return { year, month: first, day: second }
    } else {
      // Default to DD/MM for international format
      return { year, month: second, day: first }
    }
  }

  // Try month name formats
  const monthNameMatch = dateStr.match(/^(\d{1,2})[\s-]([A-Za-z]+)[\s-](\d{4})$/i)
  if (monthNameMatch) {
    const day = Number.parseInt(monthNameMatch[1])
    const month = MONTH_NAMES[monthNameMatch[2].toLowerCase().slice(0, 3)] || 1
    const year = Number.parseInt(monthNameMatch[3])
    return { year, month, day }
  }

  // Try MMM DD, YYYY
  const usMonthMatch = dateStr.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i)
  if (usMonthMatch) {
    const month = MONTH_NAMES[usMonthMatch[1].toLowerCase().slice(0, 3)] || 1
    const day = Number.parseInt(usMonthMatch[2])
    const year = Number.parseInt(usMonthMatch[3])
    return { year, month, day }
  }

  // Try native Date parsing as fallback
  const nativeDate = new Date(dateStr)
  if (!isNaN(nativeDate.getTime())) {
    return {
      year: nativeDate.getFullYear(),
      month: nativeDate.getMonth() + 1,
      day: nativeDate.getDate(),
    }
  }

  return null
}

function parseWithFormat(dateStr: string, format: string): { year: number; month: number; day: number } | null {
  // Simple format parsing for common formats
  const formatMap: Record<string, RegExp> = {
    "DD/MM/YYYY": /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
    "MM/DD/YYYY": /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
    "YYYY-MM-DD": /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
    "DD-MM-YYYY": /^(\d{1,2})-(\d{1,2})-(\d{4})$/,
    "DD.MM.YYYY": /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/,
  }

  const regex = formatMap[format]
  if (!regex) return autoParseDate(dateStr)

  const match = dateStr.match(regex)
  if (!match) return autoParseDate(dateStr)

  if (format.startsWith("YYYY")) {
    return { year: Number.parseInt(match[1]), month: Number.parseInt(match[2]), day: Number.parseInt(match[3]) }
  } else if (format.startsWith("MM")) {
    return { year: Number.parseInt(match[3]), month: Number.parseInt(match[1]), day: Number.parseInt(match[2]) }
  } else {
    return { year: Number.parseInt(match[3]), month: Number.parseInt(match[2]), day: Number.parseInt(match[1]) }
  }
}

function parseTime(timeStr: string): { hours: number; minutes: number; seconds: number } | null {
  // HH:mm:ss
  const fullMatch = timeStr.match(/^(\d{1,2}):(\d{2}):(\d{2})/)
  if (fullMatch) {
    let hours = Number.parseInt(fullMatch[1])
    const minutes = Number.parseInt(fullMatch[2])
    const seconds = Number.parseInt(fullMatch[3])

    // Check for AM/PM
    if (/PM$/i.test(timeStr) && hours < 12) hours += 12
    if (/AM$/i.test(timeStr) && hours === 12) hours = 0

    return { hours, minutes, seconds }
  }

  // HH:mm
  const shortMatch = timeStr.match(/^(\d{1,2}):(\d{2})/)
  if (shortMatch) {
    let hours = Number.parseInt(shortMatch[1])
    const minutes = Number.parseInt(shortMatch[2])

    if (/PM$/i.test(timeStr) && hours < 12) hours += 12
    if (/AM$/i.test(timeStr) && hours === 12) hours = 0

    return { hours, minutes, seconds: 0 }
  }

  // HHmmss
  const compactMatch = timeStr.match(/^(\d{2})(\d{2})(\d{2})$/)
  if (compactMatch) {
    return {
      hours: Number.parseInt(compactMatch[1]),
      minutes: Number.parseInt(compactMatch[2]),
      seconds: Number.parseInt(compactMatch[3]),
    }
  }

  return null
}

// Convert Excel serial date to JavaScript Date
function excelSerialToDate(serial: number): Date {
  // Excel's epoch starts on January 1, 1900
  // Excel incorrectly assumes 1900 is a leap year, so we need to account for that
  const utcDays = serial - 25569 // Days since Unix epoch
  const utcValue = utcDays * 86400 * 1000
  return new Date(utcValue)
}

export function getTimeOfDay(time: string): "morning" | "afternoon" | "evening" | "night" {
  const [hours] = time.split(":").map(Number)
  if (hours >= 5 && hours < 12) return "morning"
  if (hours >= 12 && hours < 17) return "afternoon"
  if (hours >= 17 && hours < 21) return "evening"
  return "night"
}

export function formatDateDisplay(isoDate: string): string {
  try {
    const date = new Date(isoDate)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  } catch {
    return isoDate
  }
}

export function formatTimeDisplay(time: string): string {
  try {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
  } catch {
    return time
  }
}
