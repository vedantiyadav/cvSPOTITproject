"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  History,
  Search,
  Filter,
  FileVideo,
  Car,
  AlertTriangle,
  ExternalLink,
  Calendar,
  RefreshCw,
  Upload,
  Trash2,
} from "lucide-react"
import { motion } from "framer-motion"
import type { HistoryItem } from "@/lib/types"

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      // Fetch from localStorage (primary storage)
      const storedHistory = localStorage.getItem("processing-history")
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory))
      }
    } catch (error) {
      console.error("Failed to fetch history:", error)
    }
    setLoading(false)
  }

  const deleteItem = (id: string) => {
    // Remove from history
    const updatedHistory = history.filter(item => item.id !== id)
    setHistory(updatedHistory)
    localStorage.setItem("processing-history", JSON.stringify(updatedHistory))
    
    // Remove the result data
    localStorage.removeItem(`result-${id}`)
  }

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.filename
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge
            variant="outline"
            className="border-green-500/20 bg-green-500/10 text-green-500"
          >
            Completed
          </Badge>
        )
      case "processing":
        return (
          <Badge
            variant="outline"
            className="border-amber-500/20 bg-amber-500/10 text-amber-500"
          >
            Processing
          </Badge>
        )
      case "failed":
        return (
          <Badge
            variant="outline"
            className="border-red-500/20 bg-red-500/10 text-red-500"
          >
            Failed
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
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
              <History className="h-8 w-8 text-[var(--sunset-orange)]" />
              Processing History
            </h1>
            <p className="text-muted-foreground">
              View all your previously processed videos and images
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={fetchHistory}
              className="gap-2 border-border"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Link href="/upload">
              <Button className="gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-primary-foreground">
                <Upload className="h-4 w-4" />
                Upload New
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by filename..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-background pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Processes</span>
              <Badge variant="outline" className="font-normal">
                {filteredHistory.length} item
                {filteredHistory.length !== 1 ? "s" : ""}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-[var(--sunset-pink)]" />
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <FileVideo className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">No History Found</h3>
                <p className="mb-6 text-muted-foreground">
                  {searchQuery || statusFilter !== "all"
                    ? "No results match your filters"
                    : "Upload a video to get started"}
                </p>
                {!searchQuery && statusFilter === "all" && (
                  <Link href="/upload">
                    <Button className="gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-primary-foreground">
                      <Upload className="h-4 w-4" />
                      Upload Video
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Vehicles</TableHead>
                      <TableHead>Violations</TableHead>
                      <TableHead>Processed At</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                              <FileVideo className="h-5 w-5 text-[var(--sunset-orange)]" />
                            </div>
                            <div>
                              <p className="max-w-[200px] truncate font-medium">
                                {item.filename}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: {item.id.slice(0, 8)}...
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span>{item.totalVehicles}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <AlertTriangle
                              className={`h-4 w-4 ${item.totalViolations > 0 ? "text-red-500" : "text-muted-foreground"}`}
                            />
                            <span
                              className={
                                item.totalViolations > 0 ? "text-red-500" : ""
                              }
                            >
                              {item.totalViolations}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span className="text-sm">
                              {formatDate(item.processedAt)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/results?id=${item.id}`}>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1"
                              >
                                <ExternalLink className="h-4 w-4" />
                                View
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => deleteItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        {filteredHistory.length > 0 && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20">
                  <FileVideo className="h-6 w-6 text-[var(--sunset-orange)]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{filteredHistory.length}</p>
                  <p className="text-sm text-muted-foreground">
                    Total Processed
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                  <Car className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {filteredHistory.reduce(
                      (sum, item) => sum + item.totalVehicles,
                      0
                    )}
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
                    {filteredHistory.reduce(
                      (sum, item) => sum + item.totalViolations,
                      0
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Total Violations
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </motion.div>
    </div>
  )
}
