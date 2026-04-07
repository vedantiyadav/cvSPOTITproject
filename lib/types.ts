export interface DetectedVehicle {
  id: string
  type: "car" | "motorcycle" | "truck" | "bus" | "auto-rickshaw"
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  confidence: number
  numberPlate: string | null
  numberPlateConfidence: number | null
  timestamp: number
  frameNumber: number
}

export interface Violation {
  id: string
  vehicleId: string
  type: "no-helmet" | "red-light" | "wrong-lane" | "overspeeding" | "no-seatbelt"
  description: string
  confidence: number
  timestamp: number
  frameNumber: number
  snapshot: string | null
}

export interface ProcessingResult {
  id: string
  filename: string
  uploadedAt: string
  processedAt: string
  status: "processing" | "completed" | "failed"
  duration: number
  totalFrames: number
  processedFrames: number
  vehicles: DetectedVehicle[]
  violations: Violation[]
  summary: {
    totalVehicles: number
    totalViolations: number
    violationsByType: Record<string, number>
    vehiclesByType: Record<string, number>
  }
}

export interface HistoryItem {
  id: string
  filename: string
  uploadedAt: string
  processedAt: string
  status: "processing" | "completed" | "failed"
  totalVehicles: number
  totalViolations: number
  thumbnailUrl?: string
}

export interface AnalyticsData {
  totalProcessed: number
  totalViolations: number
  violationTrend: {
    date: string
    count: number
  }[]
  violationsByType: {
    type: string
    count: number
    percentage: number
  }[]
  vehicleDistribution: {
    type: string
    count: number
  }[]
  peakHours: {
    hour: number
    violations: number
  }[]
  accuracyMetrics: {
    detectionAccuracy: number
    ocrAccuracy: number
    falsePositiveRate: number
  }
}
