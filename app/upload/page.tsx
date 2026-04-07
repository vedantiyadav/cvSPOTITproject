"use client"

import { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Upload,
  FileVideo,
  Image as ImageIcon,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  FileType,
  HardDrive,
  Gauge,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  analyzeVideoFrame,
  analyzeImage,
  detectViolations,
  type FrameAnalysis,
  type DetectedObject,
  type ViolationDetection,
} from "@/lib/video-analyzer"

interface FileWithPreview extends File {
  preview?: string
}

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<FileWithPreview | null>(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [processingStage, setProcessingStage] = useState("")
  const [speedLimit, setSpeedLimit] = useState(50)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0] as FileWithPreview
      if (selectedFile.type.startsWith("video/") || selectedFile.type.startsWith("image/")) {
        selectedFile.preview = URL.createObjectURL(selectedFile)
      }
      setFile(selectedFile)
      toast.success("File selected successfully")
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "video/*": [".mp4", ".avi", ".mov", ".mkv", ".webm"],
      "image/*": [".jpg", ".jpeg", ".png", ".webp"],
    },
    maxFiles: 1,
    maxSize: 500 * 1024 * 1024,
  })

  const removeFile = () => {
    if (file?.preview) {
      URL.revokeObjectURL(file.preview)
    }
    setFile(null)
  }

  const processFile = async () => {
    if (!file || !canvasRef.current) return

    setProcessing(true)
    setProgress(0)
    setProcessingStage("Initializing analysis...")

    const canvas = canvasRef.current
    const isVideo = file.type.startsWith("video/")
    const frames: FrameAnalysis[] = []
    const allVehicles: DetectedObject[] = []
    const startTime = Date.now()

    try {
      if (isVideo && videoRef.current && file.preview) {
        // Video analysis
        const video = videoRef.current
        video.src = file.preview
        
        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve()
          video.onerror = () => reject(new Error("Failed to load video"))
          setTimeout(() => reject(new Error("Video load timeout")), 10000)
        })

        canvas.width = video.videoWidth || 640
        canvas.height = video.videoHeight || 480
        
        const duration = video.duration
        const fps = 30
        const totalFrames = Math.min(Math.floor(duration * fps), 300) // Max 300 frames (10 sec at 30fps)
        const frameInterval = duration / totalFrames
        const prevVehicles = new Map<string, { x: number; speed: number }>()

        setProcessingStage("Extracting frames from video...")
        setProgress(5)

        for (let i = 0; i < totalFrames; i++) {
          video.currentTime = i * frameInterval
          
          await new Promise<void>((resolve) => {
            video.onseeked = () => resolve()
            setTimeout(resolve, 100) // Fallback
          })

          setProcessingStage(`Analyzing frame ${i + 1}/${totalFrames}...`)
          setProgress(5 + (i / totalFrames) * 70)

          const frameAnalysis = await analyzeVideoFrame(video, canvas, i, prevVehicles, fps)
          frames.push(frameAnalysis)
          
          // Collect unique vehicles
          frameAnalysis.vehicles.forEach((v) => {
            const existing = allVehicles.find(
              (av) => 
                Math.abs(av.boundingBox.x - v.boundingBox.x) < 50 &&
                Math.abs(av.boundingBox.y - v.boundingBox.y) < 50 &&
                av.type === v.type
            )
            if (!existing) {
              allVehicles.push(v)
            }
          })

          // Process in batches to avoid UI freeze
          if (i % 10 === 0) {
            await new Promise((r) => setTimeout(r, 10))
          }
        }
      } else if (file.type.startsWith("image/") && file.preview) {
        // Image analysis
        setProcessingStage("Loading image...")
        setProgress(10)

        const image = new Image()
        image.crossOrigin = "anonymous"
        
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve()
          image.onerror = () => reject(new Error("Failed to load image"))
          image.src = file.preview!
        })

        setProcessingStage("Analyzing image for vehicles...")
        setProgress(30)

        canvas.width = image.naturalWidth || image.width || 640
        canvas.height = image.naturalHeight || image.height || 480

        const frameAnalysis = await analyzeImage(image, canvas)
        frames.push(frameAnalysis)
        allVehicles.push(...frameAnalysis.vehicles)

        setProgress(75)
      }

      setProcessingStage("Detecting violations...")
      setProgress(80)

      // Detect violations based on actual analysis
      const violations = detectViolations(frames, speedLimit)

      setProcessingStage("Generating report...")
      setProgress(90)

      // Prepare result data
      const violationsByType: Record<string, number> = {}
      const vehiclesByType: Record<string, number> = {}

      violations.forEach((v) => {
        violationsByType[v.type] = (violationsByType[v.type] || 0) + 1
      })

      allVehicles.forEach((v) => {
        vehiclesByType[v.type] = (vehiclesByType[v.type] || 0) + 1
      })

      const processingDuration = Date.now() - startTime

      // Create result object
      const result = {
        id: `proc-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        filename: file.name,
        uploadedAt: new Date().toISOString(),
        processedAt: new Date().toISOString(),
        status: "completed" as const,
        duration: processingDuration,
        totalFrames: frames.length,
        processedFrames: frames.length,
        vehicles: allVehicles.map((v, i) => ({
          id: `v-${i}`,
          type: v.type,
          boundingBox: v.boundingBox,
          confidence: v.confidence,
          numberPlate: v.numberPlate.detected ? v.numberPlate.text : null,
          numberPlateConfidence: v.numberPlate.detected ? v.numberPlate.confidence : null,
          timestamp: 0,
          frameNumber: 0,
          color: v.color,
          estimatedSpeed: v.estimatedSpeed,
          position: v.position,
        })),
        violations: violations.map((v) => ({
          id: v.id,
          vehicleId: v.vehicleId,
          type: v.type,
          description: v.description,
          confidence: v.confidence,
          timestamp: v.timestamp,
          frameNumber: v.frameNumber,
          snapshot: null,
          evidence: v.evidence,
        })),
        summary: {
          totalVehicles: allVehicles.length,
          totalViolations: violations.length,
          violationsByType,
          vehiclesByType,
        },
        analysisDetails: {
          framesAnalyzed: frames.length,
          trafficSignalsDetected: frames.some((f) => f.trafficSignals.length > 0),
          speedLimitUsed: speedLimit,
        },
      }

      setProgress(100)
      setProcessingStage("Complete!")

      // Store result and navigate
      localStorage.setItem(`result-${result.id}`, JSON.stringify(result))
      
      // Also store in history
      const history = JSON.parse(localStorage.getItem("processing-history") || "[]")
      history.unshift({
        id: result.id,
        filename: result.filename,
        uploadedAt: result.uploadedAt,
        processedAt: result.processedAt,
        status: result.status,
        totalVehicles: result.summary.totalVehicles,
        totalViolations: result.summary.totalViolations,
      })
      localStorage.setItem("processing-history", JSON.stringify(history.slice(0, 50)))

      toast.success("Analysis complete!", {
        description: allVehicles.length > 0
          ? `Detected ${allVehicles.length} vehicle${allVehicles.length !== 1 ? "s" : ""} and ${violations.length} violation${violations.length !== 1 ? "s" : ""}`
          : "No vehicles detected in the media",
      })

      router.push(`/results?id=${result.id}`)
    } catch (error) {
      console.error("Processing error:", error)
      toast.error("Processing failed", {
        description: error instanceof Error ? error.message : "Please try again with a different file",
      })
      setProcessing(false)
      setProgress(0)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const isVideo = file?.type.startsWith("video/")

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hidden canvas and video for processing */}
      <canvas ref={canvasRef} className="hidden" />
      <video ref={videoRef} className="hidden" muted playsInline crossOrigin="anonymous" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-3xl font-bold md:text-4xl">
              Upload Media
            </h1>
            <p className="text-muted-foreground">
              Upload a video or image to detect traffic violations using real-time analysis
            </p>
          </div>

          {/* Speed Limit Setting */}
          <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                <Gauge className="h-5 w-5 text-[var(--sunset-orange)]" />
              </div>
              <div className="flex-1">
                <Label htmlFor="speedLimit" className="text-sm font-medium">
                  Speed Limit (km/h)
                </Label>
                <p className="text-xs text-muted-foreground">
                  Set the speed limit for violation detection
                </p>
              </div>
              <Input
                id="speedLimit"
                type="number"
                value={speedLimit}
                onChange={(e) => setSpeedLimit(Math.max(10, Math.min(200, parseInt(e.target.value) || 50)))}
                className="w-24 text-center"
                min={10}
                max={200}
                disabled={processing}
              />
            </CardContent>
          </Card>

          {/* Upload Area */}
          <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <AnimatePresence mode="wait">
                {!file ? (
                  <motion.div
                    key="dropzone"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    {...getRootProps()}
                    className={`cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all ${
                      isDragActive
                        ? "border-[var(--sunset-pink)] bg-[var(--sunset-pink)]/5"
                        : "border-border hover:border-[var(--sunset-orange)]/50 hover:bg-muted/30"
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                      <Upload className="h-8 w-8 text-[var(--sunset-orange)]" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold">
                      {isDragActive
                        ? "Drop your file here"
                        : "Drag & drop your file here"}
                    </h3>
                    <p className="mb-4 text-sm text-muted-foreground">
                      or click to browse from your computer
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded-full bg-muted px-3 py-1">
                        MP4
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1">
                        AVI
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1">
                        MOV
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1">
                        JPG
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1">
                        PNG
                      </span>
                    </div>
                    <p className="mt-4 text-xs text-muted-foreground">
                      Maximum file size: 500MB
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* File Preview */}
                    <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30">
                      {isVideo && file.preview ? (
                        <div className="relative aspect-video">
                          <video
                            src={file.preview}
                            className="h-full w-full object-cover"
                            controls={!processing}
                          />
                          {processing && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                              <div className="text-center">
                                <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin text-[var(--sunset-pink)]" />
                                <p className="text-sm font-medium">
                                  {processingStage}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : file.type.startsWith("image/") && file.preview ? (
                        <div className="relative aspect-video">
                          <img
                            src={file.preview}
                            alt="Preview"
                            className="h-full w-full object-contain"
                          />
                          {processing && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                              <div className="text-center">
                                <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin text-[var(--sunset-pink)]" />
                                <p className="text-sm font-medium">
                                  {processingStage}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex aspect-video items-center justify-center bg-muted/50">
                          {file.type.startsWith("image/") ? (
                            <ImageIcon className="h-16 w-16 text-muted-foreground" />
                          ) : (
                            <FileVideo className="h-16 w-16 text-muted-foreground" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* File Info */}
                    <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                          {isVideo ? (
                            <FileVideo className="h-5 w-5 text-[var(--sunset-orange)]" />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-[var(--sunset-orange)]" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{file.name}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <FileType className="h-3 w-3" />
                              {file.type.split("/")[1]?.toUpperCase()}
                            </span>
                            <span className="flex items-center gap-1">
                              <HardDrive className="h-3 w-3" />
                              {formatFileSize(file.size)}
                            </span>
                          </div>
                        </div>
                      </div>
                      {!processing && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={removeFile}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    {/* Progress */}
                    {processing && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {processingStage}
                          </span>
                          <span className="font-medium">
                            {Math.round(progress)}%
                          </span>
                        </div>
                        <Progress
                          value={progress}
                          className="h-2 bg-muted"
                        />
                      </div>
                    )}

                    {/* Action Buttons */}
                    {!processing && (
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={removeFile}
                          className="flex-1 border-border"
                        >
                          Remove
                        </Button>
                        <Button
                          onClick={processFile}
                          className="flex-1 gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-primary-foreground hover:opacity-90"
                        >
                          <Play className="h-4 w-4" />
                          Start Analysis
                        </Button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Processing Info */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Real-Time Analysis Pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    icon: FileVideo,
                    title: "Frame Extraction",
                    desc: "Extract and analyze individual frames from video",
                  },
                  {
                    icon: CheckCircle2,
                    title: "Vehicle Detection",
                    desc: "Detect cars, bikes, trucks, buses using pixel analysis",
                  },
                  {
                    icon: AlertCircle,
                    title: "Violation Detection",
                    desc: "Helmet, red-light, wrong-lane, speed violations",
                  },
                  {
                    icon: FileType,
                    title: "Number Plate OCR",
                    desc: "Extract plates when visible in the frame",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/20 p-3"
                  >
                    <div className="rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/10 to-[var(--sunset-pink)]/10 p-2">
                      <item.icon className="h-4 w-4 text-[var(--sunset-orange)]" />
                    </div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  <strong>Note:</strong> This system analyzes actual pixel data from your uploaded media.
                  Results depend on video/image quality, lighting, and visibility of vehicles and violations.
                  If no violations are present, none will be reported.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  )
}
