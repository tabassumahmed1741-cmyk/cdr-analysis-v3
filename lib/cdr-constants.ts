// Bangladesh telecom constants (MCC=470)
export const CDR_CONSTANTS = {
  MCC: 470,
  ALLOWED_RADIOS: ["GSM", "3G", "4G", "5G"],
  MNC_RANGE: { min: 1, max: 4 }, // Bangladesh MNC range
  LAC_RANGE: { min: 1, max: 65535 },
  CID_RANGE: { min: 1, max: 268435455 },
}

export const MNC_OPTIONS: Record<number, string> = {
  1: "Grameenphone",
  2: "Banglalink",
  3: "Robi",
  4: "Teletalk",
}

export const ALLOWED_FILE_TYPES = {
  RTF: "application/rtf",
  EXCEL_XLS: "application/vnd.ms-excel",
  EXCEL_XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

export const MAX_FILE_SIZE = 16 * 1024 * 1024 // 16MB
