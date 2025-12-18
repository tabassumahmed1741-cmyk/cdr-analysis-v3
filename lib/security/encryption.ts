import crypto from "crypto"

const ALGORITHM = "aes-256-gcm"
const KEY_LENGTH = 32
const IV_LENGTH = 16
const AUTH_TAG_LENGTH = 16

export class DataEncryption {
  private key: Buffer

  constructor(secretKey?: string) {
    // Use provided key or generate from environment
    const keyString = secretKey || process.env.ENCRYPTION_KEY || "default-key-change-in-production"
    this.key = crypto.scryptSync(keyString, "salt", KEY_LENGTH)
  }

  encrypt(data: string): string {
    const iv = crypto.randomBytes(IV_LENGTH)
    const cipher = crypto.createCipheriv(ALGORITHM, this.key, iv)

    let encrypted = cipher.update(data, "utf8", "hex")
    encrypted += cipher.final("hex")

    const authTag = cipher.getAuthTag()

    // Return iv + authTag + encrypted data
    return iv.toString("hex") + authTag.toString("hex") + encrypted
  }

  decrypt(encryptedData: string): string {
    const iv = Buffer.from(encryptedData.slice(0, IV_LENGTH * 2), "hex")
    const authTag = Buffer.from(encryptedData.slice(IV_LENGTH * 2, (IV_LENGTH + AUTH_TAG_LENGTH) * 2), "hex")
    const encrypted = encryptedData.slice((IV_LENGTH + AUTH_TAG_LENGTH) * 2)

    const decipher = crypto.createDecipheriv(ALGORITHM, this.key, iv)
    decipher.setAuthTag(authTag)

    let decrypted = decipher.update(encrypted, "hex", "utf8")
    decrypted += decipher.final("utf8")

    return decrypted
  }

  hash(data: string): string {
    return crypto.createHash("sha256").update(data).digest("hex")
  }

  verifyHash(data: string, hash: string): boolean {
    return this.hash(data) === hash
  }
}

export const encryption = new DataEncryption()
