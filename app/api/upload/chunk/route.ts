import { type NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

const UPLOAD_DIR = path.join(process.cwd(), "uploads")
const CHUNKS_DIR = path.join(UPLOAD_DIR, "chunks")

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const fileId = formData.get("fileId") as string
    const chunkIndex = Number.parseInt(formData.get("chunkIndex") as string)
    const totalChunks = Number.parseInt(formData.get("totalChunks") as string)
    const fileName = formData.get("fileName") as string
    const chunk = formData.get("chunk") as Blob

    if (!fileId || isNaN(chunkIndex) || !chunk) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Ensure directories exist
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true })
    }
    if (!existsSync(CHUNKS_DIR)) {
      await mkdir(CHUNKS_DIR, { recursive: true })
    }

    // Create file-specific chunk directory
    const fileChunkDir = path.join(CHUNKS_DIR, fileId)
    if (!existsSync(fileChunkDir)) {
      await mkdir(fileChunkDir, { recursive: true })
    }

    // Save chunk
    const chunkPath = path.join(fileChunkDir, `chunk_${chunkIndex}`)
    const buffer = Buffer.from(await chunk.arrayBuffer())
    await writeFile(chunkPath, buffer)

    // Check if all chunks are uploaded
    const uploadedChunks = Array.from({ length: totalChunks }, (_, i) => i).filter((i) =>
      existsSync(path.join(fileChunkDir, `chunk_${i}`)),
    )

    const isComplete = uploadedChunks.length === totalChunks

    if (isComplete) {
      // Merge chunks (will be implemented in next phase)
      const finalPath = path.join(UPLOAD_DIR, fileName)
      // For now, just return success

      return NextResponse.json({
        success: true,
        chunkIndex,
        isComplete: true,
        url: `/uploads/${fileName}`,
        message: "Upload completed",
      })
    }

    return NextResponse.json({
      success: true,
      chunkIndex,
      isComplete: false,
      uploadedChunks: uploadedChunks.length,
      totalChunks,
    })
  } catch (error) {
    console.error("[v0] Chunk upload error:", error)
    return NextResponse.json({ error: "Failed to upload chunk" }, { status: 500 })
  }
}
