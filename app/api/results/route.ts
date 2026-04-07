import { NextRequest, NextResponse } from "next/server"

// This API is a fallback - primary storage is now in localStorage (client-side)
// for real-time video/image analysis results

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const id = searchParams.get("id")

  // Return null - client will fetch from localStorage
  // This prevents returning mock data
  if (id) {
    return NextResponse.json(null)
  }

  return NextResponse.json(null)
}
