"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Car,
  Bike,
  Truck,
  Bus,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Download,
  Clock,
  Camera,
  Shield,
  RefreshCw,
} from "lucide-react"
import { motion } from "framer-motion"
import type { ProcessingResult } from "@/lib/types"

function ResultsContent() {
  const searchParams = useSearchParams()
  const resultId = searchParams.get("id")
  const [result, setResult] = useState<ProcessingResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResult()
  }, [resultId])

  const fetchResult = async () => {
    setLoading(true)
    try {
      // First try localStorage (primary storage for real analysis)
      if (resultId) {
        const stored = localStorage.getItem(`result-${resultId}`)
        if (stored) {
          setResult(JSON.parse(stored))
          setLoading(false)
          return
        }
      } else {
        // Get most recent from history
        const history = JSON.parse(localStorage.getItem("processing-history") || "[]")
        if (history.length > 0) {
          const latestId = history[0].id
          const stored = localStorage.getItem(`result-${latestId}`)
          if (stored) {
            setResult(JSON.parse(stored))
            setLoading(false)
            return
          }
        }
      }
      
      // Fallback to API (for backwards compatibility)
      const url = resultId ? `/api/results?id=${resultId}` : "/api/results"
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setResult(data)
        }
      }
    } catch (error) {
      console.error("Failed to fetch result:", error)
    }
    setLoading(false)
  }

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case "car":
        return Car
      case "motorcycle":
        return Bike
      case "truck":
        return Truck
      case "bus":
        return Bus
      default:
        return Car
    }
  }

  const getViolationColor = (type: string) => {
    switch (type) {
      case "no-helmet":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20"
      case "red-light":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "wrong-lane":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "overspeeding":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20"
      case "no-seatbelt":
        return "bg-purple-500/10 text-purple-500 border-purple-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const formatViolationType = (type: string) => {
    return type
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  const formatTimestamp = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const exportToCSV = () => {
    if (!result) return

    const headers = [
      "Vehicle ID",
      "Type",
      "Number Plate",
      "Confidence",
      "Violations",
      "Timestamp",
    ]
    const rows = result.vehicles.map((v) => {
      const vehicleViolations = result.violations
        .filter((vio) => vio.vehicleId === v.id)
        .map((vio) => formatViolationType(vio.type))
        .join("; ")
      return [
        v.id,
        v.type,
        v.numberPlate || "Not detected",
        `${(v.confidence * 100).toFixed(1)}%`,
        vehicleViolations || "None",
        formatTimestamp(v.timestamp),
      ]
    })

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `violations-${result.id}.csv`
    a.click()
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-[var(--sunset-pink)]" />
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="mx-auto max-w-md border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">No Results Found</h2>
            <p className="mb-6 text-muted-foreground">
              Upload a video to start detecting violations
            </p>
            <Button
              onClick={() => (window.location.href = "/upload")}
              className="gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-primary-foreground"
            >
              <Camera className="h-4 w-4" />
              Upload Video
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">Detection Results</h1>
            <p className="text-muted-foreground">{result.filename}</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={fetchResult}
              className="gap-2 border-border"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button
              onClick={exportToCSV}
              className="gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-primary-foreground"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                <Car className="h-6 w-6 text-[var(--sunset-orange)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {result.summary.totalVehicles}
                </p>
                <p className="text-sm text-muted-foreground">
                  Vehicles Detected
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {result.summary.totalViolations}
                </p>
                <p className="text-sm text-muted-foreground">
                  Violations Found
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{result.processedFrames}</p>
                <p className="text-sm text-muted-foreground">
                  Frames Processed
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--sunset-purple)]/10">
                <Clock className="h-6 w-6 text-[var(--sunset-purple)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {(result.duration / 1000).toFixed(1)}s
                </p>
                <p className="text-sm text-muted-foreground">
                  Processing Time
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="violations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 md:w-auto md:grid-cols-none">
            <TabsTrigger value="violations" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span className="hidden sm:inline">Violations</span>
            </TabsTrigger>
            <TabsTrigger value="vehicles" className="gap-2">
              <Car className="h-4 w-4" />
              <span className="hidden sm:inline">Vehicles</span>
            </TabsTrigger>
            <TabsTrigger value="plates" className="gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Number Plates</span>
            </TabsTrigger>
          </TabsList>

          {/* Violations Tab */}
          <TabsContent value="violations">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Detected Violations
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.violations.length === 0 ? (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-12 w-12 text-green-500" />
                    <p className="font-medium">No Violations Detected</p>
                    <p className="text-sm text-muted-foreground">
                      All vehicles are following traffic rules
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Confidence</TableHead>
                          <TableHead>Timestamp</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.violations.map((violation) => {
                          const vehicle = result.vehicles.find(
                            (v) => v.id === violation.vehicleId
                          )
                          return (
                            <TableRow key={violation.id}>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={getViolationColor(violation.type)}
                                >
                                  {formatViolationType(violation.type)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {vehicle && (
                                    <>
                                      {(() => {
                                        const Icon = getVehicleIcon(
                                          vehicle.type
                                        )
                                        return <Icon className="h-4 w-4" />
                                      })()}
                                      <span className="capitalize">
                                        {vehicle.type}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="max-w-xs truncate">
                                {violation.description}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={
                                    violation.confidence > 0.85
                                      ? "text-green-500"
                                      : violation.confidence > 0.7
                                        ? "text-amber-500"
                                        : "text-red-500"
                                  }
                                >
                                  {(violation.confidence * 100).toFixed(1)}%
                                </span>
                              </TableCell>
                              <TableCell>
                                {formatTimestamp(violation.timestamp)}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vehicles Tab */}
          <TabsContent value="vehicles">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5 text-[var(--sunset-orange)]" />
                  Detected Vehicles
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.vehicles.length === 0 ? (
                  <div className="py-8 text-center">
                    <Car className="mx-auto mb-2 h-12 w-12 text-muted-foreground" />
                    <p className="font-medium">No Vehicles Detected</p>
                    <p className="text-sm text-muted-foreground">
                      The uploaded media does not contain any recognizable vehicles
                    </p>
                  </div>
                ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {result.vehicles.map((vehicle) => {
                    const Icon = getVehicleIcon(vehicle.type)
                    const vehicleViolations = result.violations.filter(
                      (v) => v.vehicleId === vehicle.id
                    )
                    return (
                      <Card
                        key={vehicle.id}
                        className="border-border/50 bg-muted/30"
                      >
                        <CardContent className="p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                                <Icon className="h-5 w-5 text-[var(--sunset-orange)]" />
                              </div>
                              <div>
                                <p className="font-medium capitalize">
                                  {vehicle.type}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Frame {vehicle.frameNumber}
                                </p>
                              </div>
                            </div>
                            {vehicleViolations.length > 0 ? (
                              <Badge
                                variant="outline"
                                className="border-red-500/20 bg-red-500/10 text-red-500"
                              >
                                {vehicleViolations.length} violation
                                {vehicleViolations.length > 1 ? "s" : ""}
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="border-green-500/20 bg-green-500/10 text-green-500"
                              >
                                Clear
                              </Badge>
                            )}
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Number Plate:
                              </span>
                              <span className="font-mono font-medium">
                                {vehicle.numberPlate || "Not detected"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Detection:
                              </span>
                              <span>
                                {(vehicle.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                            {vehicle.numberPlateConfidence && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  OCR:
                                </span>
                                <span>
                                  {(
                                    vehicle.numberPlateConfidence * 100
                                  ).toFixed(1)}
                                  %
                                </span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Number Plates Tab */}
          <TabsContent value="plates">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[var(--sunset-purple)]" />
                  Extracted Number Plates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vehicle</TableHead>
                        <TableHead>Number Plate</TableHead>
                        <TableHead>OCR Confidence</TableHead>
                        <TableHead>Detection Confidence</TableHead>
                        <TableHead>Timestamp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.vehicles.map((vehicle) => {
                        const Icon = getVehicleIcon(vehicle.type)
                        return (
                          <TableRow key={vehicle.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span className="capitalize">
                                  {vehicle.type}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {vehicle.numberPlate ? (
                                <span className="rounded bg-muted px-2 py-1 font-mono font-medium">
                                  {vehicle.numberPlate}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">
                                  Not detected
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              {vehicle.numberPlateConfidence ? (
                                <span
                                  className={
                                    vehicle.numberPlateConfidence > 0.85
                                      ? "text-green-500"
                                      : vehicle.numberPlateConfidence > 0.7
                                        ? "text-amber-500"
                                        : "text-red-500"
                                  }
                                >
                                  {(
                                    vehicle.numberPlateConfidence * 100
                                  ).toFixed(1)}
                                  %
                                </span>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {(vehicle.confidence * 100).toFixed(1)}%
                            </TableCell>
                            <TableCell>
                              {formatTimestamp(vehicle.timestamp)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="h-8 w-8 animate-spin text-[var(--sunset-pink)]" />
          </div>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  )
}
