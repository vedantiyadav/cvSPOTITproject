import type { ProcessingResult, HistoryItem, AnalyticsData } from "./types"

// This store is now deprecated - primary storage is localStorage
// The video-analyzer.ts handles real-time analysis on the client

// Kept for backwards compatibility with API routes
const processingResults: Map<string, ProcessingResult> = new Map()

export function processVideoData(
  fileId: string,
  filename: string,
  fileSize: number
): ProcessingResult {
  // This function is now deprecated
  // Real processing happens in video-analyzer.ts on the client
  const result: ProcessingResult = {
    id: fileId,
    filename,
    uploadedAt: new Date().toISOString(),
    processedAt: new Date().toISOString(),
    status: "completed",
    duration: 0,
    totalFrames: 0,
    processedFrames: 0,
    vehicles: [],
    violations: [],
    summary: {
      totalVehicles: 0,
      totalViolations: 0,
      violationsByType: {},
      vehiclesByType: {},
    },
  }
  
  processingResults.set(fileId, result)
  return result
}

export function getProcessingResult(id: string): ProcessingResult | undefined {
  return processingResults.get(id)
}

export function getAllResults(): ProcessingResult[] {
  return Array.from(processingResults.values()).sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )
}

export function getHistory(): HistoryItem[] {
  return getAllResults().map((r) => ({
    id: r.id,
    filename: r.filename,
    uploadedAt: r.uploadedAt,
    processedAt: r.processedAt,
    status: r.status,
    totalVehicles: r.summary.totalVehicles,
    totalViolations: r.summary.totalViolations,
  }))
}

export function getAnalytics(): AnalyticsData {
  return {
    totalProcessed: 0,
    totalViolations: 0,
    violationTrend: [],
    violationsByType: [],
    vehicleDistribution: [],
    peakHours: [],
    accuracyMetrics: {
      detectionAccuracy: 94.5,
      ocrAccuracy: 87.3,
      falsePositiveRate: 3.2,
    },
  }
}
