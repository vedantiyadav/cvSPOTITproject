"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Camera,
  Shield,
  Zap,
  FileSearch,
  Car,
  Bike,
  AlertTriangle,
  ArrowRight,
  Play,
  CheckCircle2,
} from "lucide-react"
import { motion } from "framer-motion"

const features = [
  {
    icon: Camera,
    title: "Real-time Detection",
    description:
      "Process video feeds instantly with our advanced computer vision algorithms",
  },
  {
    icon: Shield,
    title: "High Accuracy",
    description:
      "YOLO-based detection ensuring 95%+ accuracy in vehicle identification",
  },
  {
    icon: Zap,
    title: "Fast Processing",
    description:
      "Analyze hours of footage in minutes with GPU-accelerated processing",
  },
  {
    icon: FileSearch,
    title: "OCR Number Plates",
    description:
      "Extract and verify vehicle registration numbers automatically",
  },
]

const violations = [
  { icon: AlertTriangle, name: "Red Light Jumping", color: "text-red-500" },
  { icon: Bike, name: "No Helmet Detection", color: "text-amber-500" },
  { icon: Car, name: "Wrong Lane Driving", color: "text-orange-500" },
  { icon: Zap, name: "Over-speeding", color: "text-rose-500" },
]

const stats = [
  { value: "95%", label: "Detection Accuracy" },
  { value: "500+", label: "Frames/Second" },
  { value: "87%", label: "OCR Accuracy" },
  { value: "<3%", label: "False Positive Rate" },
]

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background" />
        <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-[var(--sunset-orange)] opacity-10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-[var(--sunset-pink)] opacity-10 blur-[100px]" />
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--sunset-purple)] opacity-5 blur-[80px]" />
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-4 pb-20 pt-16 md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-4xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--sunset-pink)]/30 bg-[var(--sunset-pink)]/10 px-4 py-2 text-sm text-[var(--sunset-pink)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--sunset-pink)] opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--sunset-pink)]"></span>
            </span>
            Smart Traffic Monitoring System
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
            <span className="bg-gradient-to-r from-[var(--sunset-orange)] via-[var(--sunset-pink)] to-[var(--sunset-purple)] bg-clip-text text-transparent">
              STOPIT
            </span>
            <br />
            <span className="text-foreground">
              Traffic Violation Detection
            </span>
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Automated traffic violation detection using computer vision.
            Upload video footage and let our system identify violations,
            extract number plates, and generate detailed reports.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/upload">
              <Button
                size="lg"
                className="group gap-2 bg-gradient-to-r from-[var(--sunset-orange)] to-[var(--sunset-pink)] text-lg text-primary-foreground hover:opacity-90"
              >
                Start Detection
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/results">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-[var(--sunset-pink)]/30 text-lg hover:bg-[var(--sunset-pink)]/10"
              >
                <Play className="h-5 w-5" />
                View Demo Results
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border/50 bg-card/50 p-4 text-center backdrop-blur-sm"
            >
              <div className="text-2xl font-bold text-[var(--sunset-orange)] md:text-3xl">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">
            Powerful Detection Capabilities
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Built with state-of-the-art YOLO models and Tesseract OCR for
            accurate, reliable traffic monitoring
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="group h-full border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:border-[var(--sunset-pink)]/50 hover:shadow-lg hover:shadow-[var(--sunset-pink)]/5">
                <CardContent className="p-6">
                  <div className="mb-4 inline-flex rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/20 to-[var(--sunset-pink)]/20 p-3">
                    <feature.icon className="h-6 w-6 text-[var(--sunset-orange)]" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Violations Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              Detect Multiple Violation Types
            </h2>
            <p className="mb-8 text-muted-foreground">
              Our system is trained to identify various traffic violations with
              high precision, helping enforce road safety regulations
              effectively.
            </p>

            <div className="space-y-4">
              {violations.map((violation) => (
                <div
                  key={violation.name}
                  className="flex items-center gap-4 rounded-lg border border-border/50 bg-card/50 p-4 backdrop-blur-sm"
                >
                  <div className="rounded-lg bg-gradient-to-br from-[var(--sunset-orange)]/10 to-[var(--sunset-pink)]/10 p-2">
                    <violation.icon className={`h-5 w-5 ${violation.color}`} />
                  </div>
                  <span className="font-medium">{violation.name}</span>
                  <CheckCircle2 className="ml-auto h-5 w-5 text-green-500" />
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="aspect-video overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-[var(--sunset-orange)]/5 via-[var(--sunset-pink)]/5 to-[var(--sunset-purple)]/5 p-1">
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-card/80 backdrop-blur-sm">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--sunset-orange)] to-[var(--sunset-pink)]">
                    <Camera className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <p className="text-lg font-medium">Live Detection Preview</p>
                  <p className="text-sm text-muted-foreground">
                    Upload a video to see results
                  </p>
                </div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-[var(--sunset-orange)] opacity-20 blur-3xl" />
            <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-[var(--sunset-pink)] opacity-20 blur-3xl" />
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">How It Works</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Simple three-step process to detect traffic violations
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Upload Video",
              description:
                "Upload your traffic camera footage in MP4, AVI, or other supported formats",
            },
            {
              step: "02",
              title: "Processing",
              description:
                "Our system analyzes each frame using YOLO and extracts number plates with OCR",
            },
            {
              step: "03",
              title: "View Results",
              description:
                "Get detailed reports with detected violations, vehicle info, and timestamps",
            },
          ].map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative"
            >
              <div className="rounded-xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm">
                <div className="mb-4 text-4xl font-bold text-[var(--sunset-orange)]/30">
                  {item.step}
                </div>
                <h3 className="mb-2 text-xl font-semibold">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
              {index < 2 && (
                <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 translate-x-1/2 text-muted-foreground/30 md:block">
                  <ArrowRight className="h-8 w-8" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[var(--sunset-orange)] via-[var(--sunset-pink)] to-[var(--sunset-purple)] p-8 md:p-12"
        >
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-primary-foreground md:text-4xl">
              Ready to Get Started?
            </h2>
            <p className="mb-8 text-primary-foreground/80">
              Upload your first video and experience the power of automated
              traffic violation detection
            </p>
            <Link href="/upload">
              <Button
                size="lg"
                variant="secondary"
                className="gap-2 bg-primary-foreground text-lg text-foreground hover:bg-primary-foreground/90"
              >
                Upload Video Now
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                backgroundSize: "40px 40px",
              }}
            />
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sunset-orange)] to-[var(--sunset-pink)]">
                <Shield className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">STOPIT</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Smart Traffic Violation Detection System - Third Year Computer
              Vision Project
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
