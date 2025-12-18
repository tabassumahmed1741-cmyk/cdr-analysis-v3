import { type NextRequest, NextResponse } from "next/server"
import { readFile, writeFile, unlink, rm } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

const UPLOAD_DIR = path.join(process.cwd(), "uploads")
const CHUNKS_DIR = path.join(UPLOAD_DIR, "chunks")

export async function POST(request: NextRequest) {
  try {
    const { fileId, fileName, totalChunks } = await request.json()

    if (!fileId || !fileName || !totalChunks) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const fileChunkDir = path.join(CHUNKS_DIR, fileId)

    if (!existsSync(fileChunkDir)) {
      return NextResponse.json({ error: "Chunks not found" }, { status: 404 })
    }

    // Read and merge all chunks
    const chunks: Buffer[] = []
    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(fileChunkDir, `chunk_${i}`)
      if (!existsSync(chunkPath)) {
        return NextResponse.json({ error: `Missing chunk ${i}` }, { status: 400 })
      }
      const chunkData = await readFile(chunkPath)
      chunks.push(chunkData)
    }

    // Merge chunks into final file
    const finalBuffer = Buffer.concat(chunks)
    const finalPath = path.join(UPLOAD_DIR, fileName)
    await writeFile(finalPath, finalBuffer)

    // Clean up chunks
    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(fileChunkDir, `chunk_${i}`)
      await unlink(chunkPath)
    }
    await rm(fileChunkDir, { recursive: true })

    return NextResponse.json({
      success: true,
      url: `/uploads/${fileName}`,
      size: finalBuffer.length,
      message: "File merged successfully",
    })
  } catch (error) {
    console.error("[v0] Merge error:", error)
    return NextResponse.json({ error: "Failed to merge chunks" }, { status: 500 })
  }
}
