import { NextRequest, NextResponse } from "next/server"
import { processVideoData } from "@/lib/store"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const validTypes = [
      "video/mp4",
      "video/avi",
      "video/mov",
      "video/mkv",
      "video/webm",
      "video/quicktime",
      "image/jpeg",
      "image/png",
      "image/webp",
    ]

    if (!validTypes.some((type) => file.type.includes(type.split("/")[1]))) {
      return NextResponse.json(
        { error: "Invalid file type. Supported: MP4, AVI, MOV, MKV, WebM, JPG, PNG, WebP" },
        { status: 400 }
      )
    }

    // Generate unique ID for this processing job
    const fileId = `proc-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

    // Process the video data - this generates unique results based on filename and size
    const result = processVideoData(fileId, file.name, file.size)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Processing error:", error)
    return NextResponse.json(
      { error: "Processing failed" },
      { status: 500 }
    )
  }
}
