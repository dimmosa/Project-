"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { format, formatDistanceToNow, isValid, parseISO, differenceInHours } from "date-fns"
import {
  BookOpen,
  FileText,
  Brain,
  Layers,
  Bell,
  MessageCircle,
  Tag,
  Sparkles,
  Target,
  CalendarDays,
  Rocket,
  Bot,
  Search,
  Clock,
  ArrowRight,
  TrendingUp,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Zap,
  Calendar as CalendarIcon,
  ChevronRight,
  GraduationCap,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

const DAY_SHORT: Record<string, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
}

interface ScheduleRow {
  id?: string
  start_time?: string
  end_time?: string
  title?: string
  type?: string
  event_date?: string | null
  location?: string | null
  course?: string | null
  priority?: string | null
  source?: string
}

interface DashboardSummary {
  assignments: {
    pending: number
    /** All incomplete incl. overdue (optional; from API). */
    pendingAllIncomplete?: number
    completed?: number
    next: { title: string; due_date: string } | null
  }
  schedule: ScheduleRow[]
  quizzes: { total: number; avgScore: number }
  resources: number
  courses: { enrolled: number }
  notifications: {
    unread: number
    recent: Array<{
      id: number
      title: string
      message: string
      type: string
      is_read: boolean
      created_at: string
    }>
  }
  advisorChat: { unread: number }
  lostFound: { myListings: number }
  marketplace: { myListings: number }
  user: { name: string; email?: string; department: string }
  analytics?: {
    meta?: {
      memberSince: string | null
      completionRate: number
      totalAssignmentsTracked: number
    }
    assignments: {
      open: number
      openAllIncomplete?: number
      completed: number
      upcoming: Array<{
        title: string
        course: string | null
        due_date: string | null
        status: string | null
        priority: string | null
      }>
      byPriority?: Array<{ priority: string; count: number }>
    }
    quizzes: {
      byStatus: Array<{ status: string; count: number }>
      recentScores: Array<{
        id: number
        title: string
        score: number | null
        totalMarks: number | null
        at: string
      }>
      totalCompleted: number
    }
    scheduleByDay: Array<{ day: string; blocks: number }>
    notificationsByType: Array<{ type: string; count: number }>
    activityTimeline?: Array<{ date: string; label: string; events: number; quizzes: number }>
    dueForecast?: Array<{ date: string; label: string; count: number }>
    engagement?: {
      aiChatSessions: number
      aiChatMessages: number
      advisorMessagesTotal: number
    }
  }
}

function formatTime(t?: string | null) {
  if (!t || typeof t !== "string") return "—"
  const s = t.trim()
  return s.length >= 5 ? s.slice(0, 5) : s
}

function safeFormatDue(d?: string | null) {
  if (!d) return "—"
  try {
    const dt = parseISO(d)
    if (!isValid(dt)) return d
    return format(dt, "MMM d, yyyy")
  } catch {
    return d
  }
}

function relativeDue(d?: string | null) {
  if (!d) return null
  try {
    const dt = parseISO(d)
    if (!isValid(dt)) return null
    return formatDistanceToNow(dt, { addSuffix: true })
  } catch {
    return null
  }
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 5) return "Burning the midnight oil"
  if (h < 12) return "Good morning"
  if (h < 17) return "Good afternoon"
  if (h < 21) return "Good evening"
  return "Working late"
}

function urgencyOf(dueDate?: string | null): "overdue" | "soon" | "later" | "none" {
  if (!dueDate) return "none"
  try {
    const dt = parseISO(dueDate)
    if (!isValid(dt)) return "none"
    const hours = differenceInHours(dt, new Date())
    if (hours < 0) return "overdue"
    if (hours <= 48) return "soon"
    return "later"
  } catch {
    return "none"
  }
}

function minutesFromMidnight(t?: string | null): number | null {
  if (!t || typeof t !== "string" || t.length < 5) return null
  const [hh, mm] = t.slice(0, 5).split(":").map((x) => parseInt(x, 10))
  if (Number.isNaN(hh) || Number.isNaN(mm)) return null
  return hh * 60 + mm
}

export default function StudentDashboard() {
  const pathname = usePathname()
  const [stats, setStats] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState<Date>(new Date())

  const loadSummary = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = Boolean(opts?.silent)
    if (!silent) setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const day = format(new Date(), "yyyy-MM-dd")
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/student-summary?date=${encodeURIComponent(day)}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok) setStats(data)
    } catch (e) {
      console.error("Dashboard stats error:", e)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (pathname !== "/dashboard") return
    void loadSummary()
  }, [pathname, loadSummary])

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== "visible" || pathname !== "/dashboard") return
      void loadSummary({ silent: true })
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [pathname, loadSummary])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  const a = stats?.analytics

  const assignmentPie = useMemo(() => {
    const open = a?.assignments?.open ?? stats?.assignments?.pending ?? 0
    const done = a?.assignments?.completed ?? stats?.assignments?.completed ?? 0
    const rows = [
      { name: "Open", value: open, fill: "var(--chart-1)" },
      { name: "Done", value: done, fill: "var(--chart-2)" },
    ].filter((x) => x.value > 0)
    return { rows, open, done }
  }, [a, stats])

  const scheduleBars = useMemo(() => {
    const byDay = new Map((a?.scheduleByDay ?? []).map((x) => [x.day?.trim(), x.blocks]))
    return DAY_ORDER.map((d) => ({
      day: DAY_SHORT[d] ?? d.slice(0, 3),
      blocks: byDay.get(d) ?? 0,
    }))
  }, [a?.scheduleByDay])

  const quizTrend = useMemo(() => {
    const scores = a?.quizzes?.recentScores ?? []
    return scores.map((q) => {
      let label = "—"
      try {
        const dt = parseISO(q.at)
        if (isValid(dt)) label = format(dt, "MMM d")
      } catch {
        /* ignore */
      }
      const pct =
        q.score != null && q.totalMarks != null && q.totalMarks > 0
          ? Math.round((q.score / q.totalMarks) * 100)
          : q.score ?? 0
      return { label, score: pct, raw: q.score, total: q.totalMarks, title: q.title }
    })
  }, [a?.quizzes?.recentScores])

  const quizStatusBars = useMemo(() => {
    return (a?.quizzes?.byStatus ?? []).map((x) => ({
      status: x.status === "completed" ? "Completed" : x.status === "pending" ? "Pending" : x.status,
      count: x.count,
    }))
  }, [a?.quizzes?.byStatus])

  const priorityBars = useMemo(() => {
    return (a?.assignments?.byPriority ?? []).map((x) => ({
      priority: x.priority.length > 14 ? x.priority.slice(0, 14) + "…" : x.priority,
      count: x.count,
    }))
  }, [a?.assignments?.byPriority])

  const notifTypeBars = useMemo(() => {
    return (a?.notificationsByType ?? []).map((x) => ({
      type: x.type.length > 12 ? x.type.slice(0, 12) + "…" : x.type,
      count: x.count,
    }))
  }, [a?.notificationsByType])

  const activityTimeline = a?.activityTimeline ?? []
  const dueForecast = a?.dueForecast ?? []
  const engagement = a?.engagement

  const upcomingRows = a?.assignments?.upcoming ?? []
  const schedule: ScheduleRow[] = Array.isArray(stats?.schedule) ? stats.schedule : []
  const quizResultRows = useMemo(() => [...(a?.quizzes?.recentScores ?? [])].reverse(), [a?.quizzes?.recentScores])

  const completionRate = a?.meta?.completionRate ?? 0
  const memberSince = a?.meta?.memberSince

  const heatmapMax = useMemo(() => {
    let m = 0
    for (const d of activityTimeline) m = Math.max(m, (d.events || 0) + (d.quizzes || 0))
    return m
  }, [activityTimeline])

  const totalActivity = useMemo(
    () => activityTimeline.reduce((s, d) => s + (d.events || 0) + (d.quizzes || 0), 0),
    [activityTimeline]
  )

  const dueTotal = useMemo(() => dueForecast.reduce((s, d) => s + (d.count || 0), 0), [dueForecast])

  const quizBest = useMemo(() => {
    let best = 0
    for (const r of a?.quizzes?.recentScores ?? []) {
      if (r.score != null && r.totalMarks != null && r.totalMarks > 0) {
        best = Math.max(best, Math.round((r.score / r.totalMarks) * 100))
      }
    }
    return best
  }, [a?.quizzes?.recentScores])

  const quizDelta = useMemo(() => {
    const points = quizTrend.map((q) => q.score).filter((v) => typeof v === "number")
    if (points.length < 2) return 0
    const half = Math.floor(points.length / 2)
    const a1 = points.slice(0, half)
    const a2 = points.slice(-half)
    const avg = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / Math.max(arr.length, 1)
    return Math.round(avg(a2) - avg(a1))
  }, [quizTrend])

  if (loading) {
    return (
      <div className="relative min-h-[min(85vh,920px)] flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
        >
          <div className="absolute -top-24 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-gradient-to-br from-orange-400/25 via-rose-400/15 to-violet-500/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gradient-to-tr from-cyan-400/15 to-blue-500/10 blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center text-center max-w-md"
        >
          <div className="relative mb-8">
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-500/30 to-violet-500/30 blur-xl scale-110"
              animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.75, 0.5] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-background/80 shadow-lg shadow-orange-500/10 backdrop-blur-md dark:border-white/10 dark:bg-background/60"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <GraduationCap className="h-12 w-12 text-orange-500 dark:text-orange-400" strokeWidth={1.5} />
            </motion.div>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className={`absolute text-amber-400 ${i === 0 ? "-right-2 top-1" : i === 1 ? "-left-3 top-8" : "right-4 -bottom-1"}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.6, 1, 0.6], rotate: [0, 12, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
              >
                <Sparkles className="h-5 w-5" />
              </motion.span>
            ))}
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Preparing your dashboard
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Hang tight — we&apos;re loading your schedule, assignments, and insights.
          </p>

          <div className="mt-8 flex items-center gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-2 w-2 rounded-full bg-orange-500/80 dark:bg-orange-400/90"
                animate={{ y: [0, -8, 0], opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
              />
            ))}
          </div>

          <div className="relative mt-10 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-muted">
            <motion.div
              className="absolute left-0 top-0 h-full w-2/5 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-violet-500"
              animate={{ x: ["-100%", "320%"] }}
              transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    )
  }

  const studentName = stats?.user?.name?.trim() || "Student"
  const firstName = studentName.split(" ")[0] || "Student"
  const dept = stats?.user?.department?.trim()
  const enrolled = stats?.courses?.enrolled ?? 0
  const resources = stats?.resources ?? 0
  const quizTotal = stats?.quizzes?.total ?? 0
  const quizAvg = stats?.quizzes?.avgScore ?? 0
  const unreadN = stats?.notifications?.unread ?? 0
  const unreadAdv = stats?.advisorChat?.unread ?? 0
  const lfListings = stats?.lostFound?.myListings ?? 0
  const mpListings = stats?.marketplace?.myListings ?? 0
  const next = stats?.assignments?.next
  const nextUrgency = urgencyOf(next?.due_date)

  const minutesNow = now.getHours() * 60 + now.getMinutes()
  const todayCount = schedule.length

  const insights: Array<{ icon: React.ElementType; tone: "warn" | "good" | "info"; text: string }> = []
  if (assignmentPie.open > 0 && next) {
    const rel = relativeDue(next.due_date)
    if (rel)
      insights.push({
        icon: nextUrgency === "overdue" ? AlertTriangle : Clock,
        tone: nextUrgency === "overdue" ? "warn" : nextUrgency === "soon" ? "warn" : "info",
        text: `${next.title} ${rel}`,
      })
  }
  if (completionRate >= 75)
    insights.push({ icon: CheckCircle2, tone: "good", text: `Strong completion rate at ${completionRate}%` })
  else if (assignmentPie.open >= 5)
    insights.push({ icon: Flame, tone: "warn", text: `${assignmentPie.open} open assignments — clear the backlog` })
  if (quizDelta > 0)
    insights.push({ icon: TrendingUp, tone: "good", text: `Quiz scores up ${quizDelta}% recently` })
  else if (quizDelta < -5)
    insights.push({ icon: TrendingUp, tone: "warn", text: `Quiz scores dipped ${Math.abs(quizDelta)}% — review topics` })
  if (unreadAdv > 0)
    insights.push({ icon: MessageCircle, tone: "info", text: `${unreadAdv} unread message${unreadAdv > 1 ? "s" : ""} from your advisor` })
  if (insights.length === 0)
    insights.push({ icon: Sparkles, tone: "info", text: "All caught up — explore AI Study Path to plan your week" })

  const quickActions: Array<{
    href: string
    label: string
    icon: React.ElementType
    badge?: string | number
    tone: string
    sub?: string
  }> = [
      { href: "/dashboard/courses", label: "Courses", icon: BookOpen, badge: enrolled, tone: "from-orange-500/15 to-orange-500/5", sub: enrolled === 1 ? "1 enrolled" : `${enrolled} enrolled` },
      { href: "/dashboard/assignments", label: "Assignments", icon: FileText, badge: assignmentPie.open, tone: "from-rose-500/15 to-rose-500/5", sub: assignmentPie.open ? `${assignmentPie.open} open` : "All clear" },
      { href: "/dashboard/schedule", label: "Schedule", icon: CalendarIcon, badge: todayCount, tone: "from-amber-500/15 to-amber-500/5", sub: todayCount ? `${todayCount} today` : "Free day" },
      { href: "/dashboard/study-path", label: "AI Study Path", icon: Rocket, tone: "from-violet-500/15 to-violet-500/5", sub: "Plan your week" },
      { href: "/dashboard/quizzes", label: "AI Quizzes", icon: Brain, badge: quizTotal, tone: "from-emerald-500/15 to-emerald-500/5", sub: quizTotal ? `${quizAvg.toFixed(0)}% avg` : "Start a quiz" },
      { href: "/dashboard/resources", label: "Resource Vault", icon: Layers, badge: resources, tone: "from-teal-500/15 to-teal-500/5", sub: resources === 1 ? "1 saved" : `${resources} saved` },
      { href: "/dashboard/advisor", label: "AI Chatbot", icon: Bot, badge: engagement?.aiChatSessions ?? 0, tone: "from-fuchsia-500/15 to-fuchsia-500/5", sub: engagement?.aiChatSessions ? `${engagement?.aiChatSessions} chats` : "Ask anything" },
      { href: "/dashboard/advisor-chat", label: "Advisor Chat", icon: MessageCircle, badge: unreadAdv, tone: "from-sky-500/15 to-sky-500/5", sub: unreadAdv ? `${unreadAdv} new` : "All read" },
    ]

  const utilityLinks: Array<{ href: string; label: string; icon: React.ElementType; count?: number }> = [
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, count: unreadN },
    { href: "/dashboard/marketplace", label: "Marketplace", icon: Tag, count: mpListings },
    { href: "/dashboard/lost-found", label: "Lost & Found", icon: Search, count: lfListings },
  ]

  const pieConfig = {
    Open: { label: "Open", color: "var(--chart-1)" },
    Done: { label: "Completed", color: "var(--chart-2)" },
  }
  const scheduleChartConfig = { blocks: { label: "Blocks", color: "var(--chart-3)" } }
  const quizLineConfig = { score: { label: "Score %", color: "var(--chart-2)" } }
  const dueConfig = { count: { label: "Due", color: "var(--chart-1)" } }
  const priorityConfig = { count: { label: "Tasks", color: "var(--chart-4)" } }
  const quizStatusConfig = { count: { label: "Quizzes", color: "var(--chart-2)" } }
  const notifBarConfig = { count: { label: "Count", color: "var(--chart-5)" } }

  const ringR = 52
  const ringC = 2 * Math.PI * ringR
  const ringPct = Math.min(100, Math.max(0, completionRate))
  const ringOffset = ringC - (ringPct / 100) * ringC

  return (
    <div className="p-4 lg:p-8 mx-auto space-y-8 pb-20">
      {/* HERO COMMAND STRIP */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl border bg-gradient-to-br from-primary/[0.08] via-card to-secondary/[0.06] shadow-sm overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(600px circle at 0% 0%, var(--primary), transparent 40%), radial-gradient(500px circle at 100% 100%, var(--secondary), transparent 40%)",
            mixBlendMode: "soft-light",
          }}
        />
        <div className="relative p-6 lg:p-8 grid lg:grid-cols-[1fr_auto] gap-8 items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="font-medium gap-1.5">
                <Activity className="h-3 w-3" /> Live data
              </Badge>
              {dept ? <Badge variant="outline" className="font-normal">{dept}</Badge> : null}
              {memberSince ? (
                <Badge variant="outline" className="font-normal gap-1.5 text-muted-foreground">
                  <CalendarDays className="h-3 w-3" />
                  Since {(() => { try { const dt = parseISO(memberSince); return isValid(dt) ? format(dt, "MMM yyyy") : "—" } catch { return "—" } })()}
                </Badge>
              ) : null}
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{getGreeting()},</p>
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight" style={{ fontFamily: "var(--font-heading, inherit)" }}>
                {firstName}
                <span className="text-primary">.</span>
              </h1>
              <p className="text-sm text-muted-foreground mt-1">{format(now, "EEEE, MMMM d · HH:mm")}</p>
            </div>
            {next ? (
              <Link
                href="/dashboard/assignments"
                className={`group inline-flex items-center gap-3 rounded-2xl border px-4 py-3 max-w-full transition-all hover:shadow-md ${nextUrgency === "overdue"
                    ? "border-destructive/40 bg-destructive/5"
                    : nextUrgency === "soon"
                      ? "border-amber-500/40 bg-amber-500/5"
                      : "border-primary/30 bg-primary/5"
                  }`}
              >
                <span
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${nextUrgency === "overdue" ? "bg-destructive/15 text-destructive" : nextUrgency === "soon" ? "bg-amber-500/15 text-amber-600" : "bg-primary/15 text-primary"
                    }`}
                >
                  <Target className="h-4 w-4" />
                  {nextUrgency !== "later" && (
                    <span className={`absolute inset-0 rounded-xl animate-ping ${nextUrgency === "overdue" ? "bg-destructive/30" : "bg-amber-500/30"}`} />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Next deadline</p>
                  <p className="text-sm font-semibold truncate">{next.title}</p>
                  <p className="text-xs text-muted-foreground">{relativeDue(next.due_date) ?? safeFormatDue(next.due_date)}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0" />
              </Link>
            ) : (
              <div className="inline-flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold">No upcoming deadlines</p>
                  <p className="text-xs text-muted-foreground">You&apos;re ahead of schedule</p>
                </div>
              </div>
            )}
          </div>

          {/* COMPLETION RING */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <svg height="160" width="160" className="-rotate-90">
                <circle cx="80" cy="80" r={ringR} stroke="currentColor" className="text-muted/40" strokeWidth="10" fill="transparent" />
                <motion.circle
                  cx="80"
                  cy="80"
                  r={ringR}
                  stroke="url(#ringGrad)"
                  strokeLinecap="round"
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={ringC}
                  initial={{ strokeDashoffset: ringC }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--secondary)" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold tabular-nums leading-none">{ringPct.toFixed(0)}<span className="text-lg text-muted-foreground">%</span></p>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-bold">Completion</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{assignmentPie.done}/{assignmentPie.open + assignmentPie.done}</p>
              </div>
            </div>
          </div>
        </div>

        {/* SMART INSIGHTS STRIP */}
        <div className="relative border-t bg-background/50 backdrop-blur-sm px-6 lg:px-8 py-3 flex flex-wrap gap-2">
          {insights.slice(0, 4).map((ins, i) => {
            const Icon = ins.icon
            return (
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${ins.tone === "warn"
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
                    : ins.tone === "good"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                      : "bg-primary/10 text-primary border-primary/30"
                  }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate max-w-[280px]">{ins.text}</span>
              </span>
            )
          })}
        </div>
      </motion.section>

      {/* QUICK ACTIONS */}
      <section>
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Jump back in</h2>
            <p className="text-xs text-muted-foreground/70">Live counts from your account</p>
          </div>
          <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
            <Zap className="h-3 w-3" /> 8 modules
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((q, idx) => {
            const Icon = q.icon
            return (
              <motion.div
                key={q.href}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
              >
                <Link href={q.href}>
                  <Card className={`group relative h-full overflow-hidden rounded-2xl border bg-gradient-to-br ${q.tone} hover:shadow-lg hover:-translate-y-0.5 transition-all`}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="h-10 w-10 rounded-xl bg-background border flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                          <Icon className="h-5 w-5 text-foreground" />
                        </div>
                        {q.badge !== undefined && Number(q.badge) > 0 ? (
                          <span className="rounded-full bg-foreground text-background text-[10px] font-bold px-2 py-0.5 tabular-nums">
                            {q.badge}
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <p className="text-sm font-bold leading-tight">{q.label}</p>
                        {q.sub ? <p className="text-[11px] text-muted-foreground mt-0.5">{q.sub}</p> : null}
                      </div>
                      <ChevronRight className="absolute right-3 bottom-3 h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
        </div>

        {/* Utility links */}
        <div className="mt-3 flex flex-wrap gap-2">
          {utilityLinks.map((u) => {
            const Icon = u.icon
            return (
              <Link key={u.href} href={u.href}>
                <span className="inline-flex items-center gap-2 rounded-xl border bg-card hover:bg-muted/60 px-3 py-1.5 text-xs font-medium transition-colors">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {u.label}
                  {u.count != null && u.count > 0 ? (
                    <span className="rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 tabular-nums">
                      {u.count}
                    </span>
                  ) : null}
                </span>
              </Link>
            )
          })}
          <Link href="/dashboard/help">
            <span className="inline-flex items-center gap-2 rounded-xl border bg-card hover:bg-muted/60 px-3 py-1.5 text-xs font-medium transition-colors">
              <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
              Help & Support
            </span>
          </Link>
        </div>
      </section>

      {/* TODAY'S MISSION + SMART INBOX */}
      <section className="grid lg:grid-cols-3 gap-6">
        <Card className="rounded-2xl border shadow-sm lg:col-span-2 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Today&apos;s mission
              </CardTitle>
              <CardDescription>Live calendar + recurring template</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs h-7">
              <Link href="/dashboard/schedule">
                Open schedule <ArrowRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {schedule.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed rounded-xl bg-muted/20">
                <CalendarIcon className="h-10 w-10 text-muted-foreground/30 mb-2" />
                <p className="text-sm font-medium">Nothing scheduled today</p>
                <p className="text-xs text-muted-foreground mt-1">A free day to focus on AI Study Path or quizzes.</p>
              </div>
            ) : (
              <ol className="relative pl-5 space-y-3">
                <span className="absolute left-1.5 top-2 bottom-2 w-px bg-border" />
                {schedule.map((ev, i) => {
                  const start = minutesFromMidnight(ev.start_time)
                  const end = minutesFromMidnight(ev.end_time)
                  const isNow = start != null && end != null && minutesNow >= start && minutesNow <= end
                  const isPast = end != null && minutesNow > end
                  return (
                    <li key={ev.id ?? i} className="relative pl-1">
                      <span
                        className={`absolute -left-[1.05rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-background ${isNow ? "bg-primary animate-pulse" : isPast ? "bg-muted-foreground/30" : "bg-secondary"
                          }`}
                      />
                      <div
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${isNow ? "border-primary/40 bg-primary/5" : isPast ? "opacity-60" : "bg-card"
                          }`}
                      >
                        <div className="font-mono text-[11px] tabular-nums shrink-0 text-muted-foreground w-[88px]">
                          {formatTime(ev.start_time)}–{formatTime(ev.end_time)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{ev.title || "Untitled"}</p>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                            {ev.course ? <span className="truncate">{ev.course}</span> : null}
                            {ev.location ? <span className="truncate">· {ev.location}</span> : null}
                            <Badge variant="outline" className="text-[9px] h-4 px-1.5 font-normal capitalize">
                              {ev.source === "calendar" ? "Calendar" : ev.source === "recurring" ? "Weekly" : ev.type || "Event"}
                            </Badge>
                          </div>
                        </div>
                        {isNow ? (
                          <Badge className="text-[10px] bg-primary text-primary-foreground shrink-0">NOW</Badge>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> Smart inbox
              </CardTitle>
              <CardDescription>{unreadN} unread</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs h-7">
              <Link href="/dashboard/notifications">
                View all <ArrowRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {(stats?.notifications?.recent ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed rounded-xl bg-muted/20">
                <Bell className="h-9 w-9 text-muted-foreground/30 mb-2" />
                <p className="text-sm font-medium">All caught up</p>
                <p className="text-xs text-muted-foreground mt-1">No new alerts.</p>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {(stats?.notifications?.recent ?? []).slice(0, 5).map((n) => (
                  <li
                    key={n.id}
                    className={`flex items-start gap-3 rounded-xl border px-3 py-2 ${n.is_read ? "bg-card" : "bg-primary/5 border-primary/20"
                      }`}
                  >
                    <span
                      className={`mt-0.5 h-7 w-7 shrink-0 rounded-lg flex items-center justify-center ${n.type === "deadline"
                          ? "bg-rose-500/10 text-rose-600"
                          : n.type === "advisor"
                            ? "bg-secondary/15 text-secondary"
                            : n.type === "system"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                        }`}
                    >
                      {n.type === "deadline" ? <Clock className="h-3.5 w-3.5" /> : n.type === "advisor" ? <MessageCircle className="h-3.5 w-3.5" /> : n.type === "system" ? <Zap className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold truncate">{n.title}</p>
                        {!n.is_read ? <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" /> : null}
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5 tabular-nums">
                        {(() => { try { const dt = parseISO(n.created_at); return isValid(dt) ? formatDistanceToNow(dt, { addSuffix: true }) : "" } catch { return "" } })()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      {/* PERFORMANCE PULSE */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" /> Assignment health
            </CardTitle>
            <CardDescription>Open vs completed</CardDescription>
          </CardHeader>
          <CardContent>
            {assignmentPie.rows.length === 0 ? (
              <EmptyChart message="No assignment rows yet." />
            ) : (
              <div className="relative">
                <ChartContainer config={pieConfig} className="mx-auto aspect-square max-h-[220px] w-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
                    <Pie
                      data={assignmentPie.rows}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={88}
                      strokeWidth={2}
                      stroke="var(--background)"
                    />
                  </PieChart>
                </ChartContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-2xl font-bold tabular-nums leading-none">{completionRate.toFixed(0)}%</p>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5 font-bold">Done</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground font-bold">Open</p>
                <p className="text-lg font-bold tabular-nums">{assignmentPie.open}</p>
              </div>
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground font-bold">Done</p>
                <p className="text-lg font-bold tabular-nums">{assignmentPie.done}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4 text-secondary" /> Quiz performance
            </CardTitle>
            <CardDescription>Recent score trend (%)</CardDescription>
          </CardHeader>
          <CardContent>
            {quizTrend.length === 0 ? (
              <EmptyChart message="Complete a quiz to see your trend." />
            ) : (
              <ChartContainer config={quizLineConfig} className="h-[200px] w-full">
                <LineChart data={quizTrend} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="quizFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} tick={{ fontSize: 10 }} />
                  <YAxis width={28} tickLine={false} axisLine={false} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(_, p) => (p?.[0]?.payload?.title as string) || ""}
                      />
                    }
                  />
                  <Line type="monotone" dataKey="score" stroke="var(--chart-2)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--chart-2)" }} />
                </LineChart>
              </ChartContainer>
            )}
            <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground font-bold">Avg</p>
                <p className="text-base font-bold tabular-nums">{quizAvg.toFixed(0)}%</p>
              </div>
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase text-muted-foreground font-bold">Best</p>
                <p className="text-base font-bold tabular-nums">{quizBest}%</p>
              </div>
              <div className={`rounded-lg px-3 py-2 ${quizDelta > 0 ? "bg-emerald-500/10" : quizDelta < 0 ? "bg-rose-500/10" : "bg-muted/40"}`}>
                <p className="text-[10px] uppercase text-muted-foreground font-bold">Trend</p>
                <p className={`text-base font-bold tabular-nums flex items-center gap-1 ${quizDelta > 0 ? "text-emerald-600" : quizDelta < 0 ? "text-rose-600" : ""}`}>
                  {quizDelta > 0 ? "+" : ""}{quizDelta}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> Engagement
            </CardTitle>
            <CardDescription>Your conversation footprint</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <EngagementRow label="AI Chatbot sessions" icon={Bot} value={engagement?.aiChatSessions ?? 0} max={Math.max(engagement?.aiChatSessions ?? 0, 1)} tone="primary" />
            <EngagementRow label="AI Chatbot messages" icon={Sparkles} value={engagement?.aiChatMessages ?? 0} max={Math.max(engagement?.aiChatMessages ?? 0, 1)} tone="secondary" />
            <EngagementRow label="Advisor messages" icon={MessageCircle} value={engagement?.advisorMessagesTotal ?? 0} max={Math.max(engagement?.advisorMessagesTotal ?? 0, 1)} tone="accent" />
            <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center">
              <Mini label="Resources" value={resources} />
              <Mini label="Marketplace" value={mpListings} />
              <Mini label="Lost & Found" value={lfListings} />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 14-DAY ACTIVITY HEATMAP */}
      <section>
        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> 14-day activity heatmap
              </CardTitle>
              <CardDescription>Calendar events + completed quizzes per day</CardDescription>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums leading-none">{totalActivity}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Total events</p>
            </div>
          </CardHeader>
          <CardContent>
            {activityTimeline.length === 0 ? (
              <EmptyChart message="No activity data available yet." />
            ) : (
              <>
                <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
                  {activityTimeline.map((d) => {
                    const v = (d.events || 0) + (d.quizzes || 0)
                    const ratio = heatmapMax > 0 ? v / heatmapMax : 0
                    let bg = "bg-muted"
                    if (ratio > 0 && ratio <= 0.25) bg = "bg-primary/20"
                    else if (ratio <= 0.5) bg = "bg-primary/40"
                    else if (ratio <= 0.75) bg = "bg-primary/65"
                    else if (ratio > 0) bg = "bg-primary"
                    return (
                      <div key={d.date} className="relative group aspect-square">
                        <div className={`h-full w-full rounded-md border ${bg} transition-all hover:scale-110 hover:shadow-md`} />
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                          <div className="rounded-lg bg-popover border shadow-lg px-2.5 py-1.5 text-[11px] whitespace-nowrap">
                            <p className="font-bold">{d.label}</p>
                            <p className="text-muted-foreground tabular-nums">
                              {d.events} cal · {d.quizzes} quiz
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between mt-3 text-[10px] text-muted-foreground">
                  <span>2 weeks ago</span>
                  <div className="flex items-center gap-1">
                    <span>Less</span>
                    <span className="h-3 w-3 rounded-sm bg-muted border" />
                    <span className="h-3 w-3 rounded-sm bg-primary/20 border" />
                    <span className="h-3 w-3 rounded-sm bg-primary/40 border" />
                    <span className="h-3 w-3 rounded-sm bg-primary/65 border" />
                    <span className="h-3 w-3 rounded-sm bg-primary border" />
                    <span>More</span>
                  </div>
                  <span>Today</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* WORKLOAD MAP */}
      <section className="grid lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Weekly schedule load</CardTitle>
            <CardDescription>Calendar + recurring template, by day</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={scheduleChartConfig} className="h-[240px] w-full">
              <BarChart data={scheduleBars} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={6} />
                <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="blocks" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Due-date pressure</CardTitle>
              <CardDescription>Open assignments due over next 14 days</CardDescription>
            </div>
            <span className="text-2xl font-bold tabular-nums">{dueTotal}</span>
          </CardHeader>
          <CardContent>
            {dueTotal === 0 ? (
              <EmptyChart message="No upcoming due dates in the next two weeks." />
            ) : (
              <ChartContainer config={dueConfig} className="h-[240px] w-full">
                <AreaChart data={dueForecast} margin={{ left: 4, right: 4, top: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dueArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} tick={{ fontSize: 10 }} />
                  <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 10 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="count" stroke="var(--chart-1)" strokeWidth={2} fill="url(#dueArea)" />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </section>

      {/* DETAIL PANELS: PRIORITY + QUIZ PIPELINE */}
      <section className="grid lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Open work by priority</CardTitle>
            <CardDescription>How your pending assignments stack</CardDescription>
          </CardHeader>
          <CardContent>
            {priorityBars.length === 0 ? (
              <EmptyChart message="No open assignments or priorities set." />
            ) : (
              <ChartContainer config={priorityConfig} className="h-[220px] w-full">
                <BarChart data={priorityBars} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="priority" width={84} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--chart-4)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Quiz pipeline</CardTitle>
            <CardDescription>Status distribution across all quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            {quizStatusBars.length === 0 ? (
              <EmptyChart message="No quizzes yet." />
            ) : (
              <ChartContainer config={quizStatusConfig} className="h-[220px] w-full">
                <BarChart data={quizStatusBars} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 0 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="status" width={84} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--chart-2)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </section>

      {/* RECORDS TABS */}
      <Tabs defaultValue="upcoming" className="w-full space-y-4">
        <TabsList className="grid w-full max-w-lg grid-cols-3 rounded-xl h-11">
          <TabsTrigger value="upcoming" className="rounded-lg text-xs sm:text-sm">Upcoming</TabsTrigger>
          <TabsTrigger value="quizzes" className="rounded-lg text-xs sm:text-sm">Recent quizzes</TabsTrigger>
          <TabsTrigger value="alerts" className="rounded-lg text-xs sm:text-sm">Alerts mix</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-4">
          <Card className="rounded-2xl border shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-semibold">Upcoming deadlines</CardTitle>
                <CardDescription>Your queued open assignments</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm" className="text-xs h-8">
                <Link href="/dashboard/assignments">All assignments <ArrowRight className="h-3 w-3 ml-1" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {upcomingRows.length === 0 ? (
                <p className="text-sm text-muted-foreground px-6 py-10">No open assignments — nice work.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task</TableHead>
                        <TableHead>Course</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead>When</TableHead>
                        <TableHead>Priority</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {upcomingRows.map((row, i) => {
                        const u = urgencyOf(row.due_date)
                        return (
                          <TableRow key={`${row.title}-${i}`}>
                            <TableCell className="font-medium max-w-[180px] truncate">{row.title}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{row.course || "—"}</TableCell>
                            <TableCell className="text-sm whitespace-nowrap">{safeFormatDue(row.due_date)}</TableCell>
                            <TableCell className="text-xs whitespace-nowrap">
                              <span
                                className={`rounded-full px-2 py-0.5 font-medium ${u === "overdue"
                                    ? "bg-destructive/10 text-destructive"
                                    : u === "soon"
                                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                              >
                                {relativeDue(row.due_date) ?? "—"}
                              </span>
                            </TableCell>
                            <TableCell className="text-xs capitalize">{row.priority || "—"}</TableCell>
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

        <TabsContent value="quizzes" className="mt-4">
          <Card className="rounded-2xl border shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-semibold">Recent quiz results</CardTitle>
                <CardDescription>Newest first</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm" className="text-xs h-8">
                <Link href="/dashboard/quizzes">Open quizzes <ArrowRight className="h-3 w-3 ml-1" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {quizResultRows.length === 0 ? (
                <p className="text-sm text-muted-foreground px-6 py-10">No completed quizzes yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Quiz</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                        <TableHead className="text-right">Out of</TableHead>
                        <TableHead className="text-right">%</TableHead>
                        <TableHead className="text-right">Completed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quizResultRows.map((q) => {
                        const pct =
                          q.score != null && q.totalMarks != null && q.totalMarks > 0
                            ? Math.round((q.score / q.totalMarks) * 100)
                            : null
                        return (
                          <TableRow key={q.id}>
                            <TableCell className="font-medium max-w-[220px] truncate">{q.title}</TableCell>
                            <TableCell className="text-right tabular-nums">{q.score ?? "—"}</TableCell>
                            <TableCell className="text-right text-muted-foreground tabular-nums">{q.totalMarks ?? "—"}</TableCell>
                            <TableCell className="text-right tabular-nums font-semibold">
                              {pct != null ? (
                                <span className={pct >= 75 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-rose-600"}>
                                  {pct}%
                                </span>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground whitespace-nowrap">
                              {(() => { try { const dt = parseISO(q.at); return isValid(dt) ? format(dt, "MMM d, HH:mm") : "—" } catch { return "—" } })()}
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

        <TabsContent value="alerts" className="mt-4">
          <Card className="rounded-2xl border shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Notifications by type</CardTitle>
              <CardDescription>All-time mix across your account</CardDescription>
            </CardHeader>
            <CardContent>
              {notifTypeBars.length === 0 ? (
                <EmptyChart message="No notifications." />
              ) : (
                <ChartContainer config={notifBarConfig} className="h-[240px] w-full">
                  <BarChart data={notifTypeBars} margin={{ left: 8, right: 8, top: 8, bottom: 24 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="type" tickLine={false} axisLine={false} tickMargin={8} interval={0} angle={-20} textAnchor="end" height={56} tick={{ fontSize: 10 }} />
                    <YAxis width={32} tickLine={false} axisLine={false} allowDecimals={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--chart-5)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EngagementRow({
  label,
  icon: Icon,
  value,
  max,
  tone,
}: {
  label: string
  icon: React.ElementType
  value: number
  max: number
  tone: "primary" | "secondary" | "accent"
}) {
  const ratio = max > 0 ? Math.min(100, (value / max) * 100) : 0
  const color = tone === "primary" ? "var(--chart-1)" : tone === "secondary" ? "var(--chart-2)" : "var(--chart-3)"
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
          <Icon className="h-3.5 w-3.5" /> {label}
        </span>
        <span className="font-bold tabular-nums">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${ratio}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  )
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-base font-bold tabular-nums leading-none">{value}</p>
      <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold mt-1">{label}</p>
    </div>
  )
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed bg-muted/20 px-4">
      <p className="text-sm text-muted-foreground text-center">{message}</p>
    </div>
  )
}
