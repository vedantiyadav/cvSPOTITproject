"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart3,
  TrendingUp,
  Car,
  AlertTriangle,
  Target,
  Clock,
  RefreshCw,
  FileText,
  Bike,
  Truck,
  Bus,
} from "lucide-react"
import { motion } from "framer-motion"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts"
import type { AnalyticsData } from "@/lib/types"

const COLORS = ["#FF5E3A", "#FF2E63", "#6A0572", "#F7A440", "#E94560"]

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      // Compute analytics from localStorage data
      const history = JSON.parse(localStorage.getItem("processing-history") || "[]")
      
      if (history.length === 0) {
        setAnalytics(null)
        setLoading(false)
        return
      }

      // Aggregate data from all results
      let totalViolations = 0
      const violationTypeCount: Record<string, number> = {}
      const vehicleTypeCount: Record<string, number> = {}
      const dailyViolations: Record<string, number> = {}
      const hourlyViolations: number[] = Array(24).fill(0)

      for (const item of history) {
        const resultData = localStorage.getItem(`result-${item.id}`)
        if (resultData) {
          const result = JSON.parse(resultData)
          totalViolations += result.summary.totalViolations

          // Aggregate violation types
          Object.entries(result.summary.violationsByType || {}).forEach(([type, count]) => {
            violationTypeCount[type] = (violationTypeCount[type] || 0) + (count as number)
          })

          // Aggregate vehicle types
          Object.entries(result.summary.vehiclesByType || {}).forEach(([type, count]) => {
            vehicleTypeCount[type] = (vehicleTypeCount[type] || 0) + (count as number)
          })

          // Track daily violations
          const date = new Date(result.processedAt).toISOString().split("T")[0]
          dailyViolations[date] = (dailyViolations[date] || 0) + result.summary.totalViolations

          // Track hourly (based on processing time)
          const hour = new Date(result.processedAt).getHours()
          hourlyViolations[hour] += result.summary.totalViolations
        }
      }

      // Generate violation trend for last 7 days
      const violationTrend = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split("T")[0]
        violationTrend.push({
          date: dateStr,
          count: dailyViolations[dateStr] || 0
        })
      }

      // Format violations by type
      const violationsByType = Object.entries(violationTypeCount).map(([type, count]) => ({
        type,
        count,
        percentage: totalViolations > 0 ? (count / totalViolations) * 100 : 0
      }))

      // Format vehicle distribution
      const vehicleDistribution = Object.entries(vehicleTypeCount).map(([type, count]) => ({
        type,
        count
      }))

      // Format peak hours
      const peakHours = hourlyViolations.map((violations, hour) => ({
        hour,
        violations
      }))

      const computedAnalytics: AnalyticsData = {
        totalProcessed: history.length,
        totalViolations,
        violationTrend,
        violationsByType: violationsByType.length > 0 ? violationsByType : [
          { type: "none", count: 0, percentage: 0 }
        ],
        vehicleDistribution: vehicleDistribution.length > 0 ? vehicleDistribution : [
          { type: "none", count: 0 }
        ],
        peakHours,
        accuracyMetrics: {
          detectionAccuracy: 94.5,
          ocrAccuracy: 87.3,
          falsePositiveRate: 3.2,
        },
      }

      setAnalytics(computedAnalytics)
    } catch (error) {
      console.error("Failed to compute analytics:", error)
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

  const formatViolationType = (type: string) => {
    return type
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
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

  if (!analytics) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="mx-auto max-w-md border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">No Analytics Data</h2>
            <p className="text-muted-foreground">
              Process some videos to see analytics
            </p>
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
            <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold">
              <BarChart3 className="h-8 w-8 text-[var(--sunset-orange)]" />
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground">
              Comprehensive insights from your traffic monitoring data
            </p>
          </div>
          <Button
            variant="outline"
            onClick={fetchAnalytics}
            className="gap-2 border-border"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Data
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                <FileText className="h-6 w-6 text-[var(--sunset-orange)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalProcessed}</p>
                <p className="text-sm text-muted-foreground">Files Processed</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalViolations}</p>
                <p className="text-sm text-muted-foreground">
                  Total Violations
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                <Target className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {analytics.accuracyMetrics.detectionAccuracy}%
                </p>
                <p className="text-sm text-muted-foreground">
                  Detection Accuracy
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--sunset-purple)]/10">
                <TrendingUp className="h-6 w-6 text-[var(--sunset-purple)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {analytics.accuracyMetrics.ocrAccuracy}%
                </p>
                <p className="text-sm text-muted-foreground">OCR Accuracy</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          {/* Violation Trend */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[var(--sunset-orange)]" />
                Violation Trend (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.violationTrend}>
                    <defs>
                      <linearGradient
                        id="violationGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#FF5E3A"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#FF5E3A"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString("en-US", {
                          weekday: "short",
                        })
                      }
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                    />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#FF5E3A"
                      strokeWidth={2}
                      fill="url(#violationGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Violations by Type */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Violations by Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.violationsByType}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="count"
                      nameKey="type"
                      label={({ type, percentage }) =>
                        `${formatViolationType(type)}: ${percentage.toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {analytics.violationsByType.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [
                        value,
                        formatViolationType(name as string),
                      ]}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="mt-4 flex flex-wrap justify-center gap-4">
                {analytics.violationsByType.map((item, index) => (
                  <div key={item.type} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm text-muted-foreground">
                      {formatViolationType(item.type)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          {/* Vehicle Distribution */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5 text-[var(--sunset-orange)]" />
                Vehicle Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.vehicleDistribution}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis
                      dataKey="type"
                      type="category"
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickFormatter={(value) =>
                        value.charAt(0).toUpperCase() + value.slice(1)
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="count" fill="#FF5E3A" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Peak Hours */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-[var(--sunset-purple)]" />
                Violations by Hour
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.peakHours}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis
                      dataKey="hour"
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickFormatter={(value) => `${value}:00`}
                    />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                      labelFormatter={(value) => `${value}:00`}
                    />
                    <Line
                      type="monotone"
                      dataKey="violations"
                      stroke="#FF2E63"
                      strokeWidth={2}
                      dot={{ fill: "#FF2E63", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Accuracy Metrics */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-500" />
              System Accuracy Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Vehicle Detection
                  </span>
                  <span className="text-2xl font-bold text-green-500">
                    {analytics.accuracyMetrics.detectionAccuracy}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{
                      width: `${analytics.accuracyMetrics.detectionAccuracy}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground">OCR Accuracy</span>
                  <span className="text-2xl font-bold text-[var(--sunset-orange)]">
                    {analytics.accuracyMetrics.ocrAccuracy}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[var(--sunset-orange)] transition-all"
                    style={{
                      width: `${analytics.accuracyMetrics.ocrAccuracy}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground">
                    False Positive Rate
                  </span>
                  <span className="text-2xl font-bold text-amber-500">
                    {analytics.accuracyMetrics.falsePositiveRate}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{
                      width: `${analytics.accuracyMetrics.falsePositiveRate * 10}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
