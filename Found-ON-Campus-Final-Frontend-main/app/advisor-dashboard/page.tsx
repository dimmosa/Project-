"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "sonner"
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip as RechartsTooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    LineChart,
    Line,
} from "recharts"
import {
    Users,
    UserCheck,
    MessageCircle,
    BarChart3,
    ArrowRight,
    Calendar,
    FileText,
    Bell,
    Clock,
    Loader2,
    Settings,
    ChevronRight,
    AlertCircle,
    Video,
} from "lucide-react"

type StudentRow = {
    id: number
    full_name: string
    email: string
    department: string
    major?: string | null
    status: string
    created_at?: string
}

type AdvisorCounts = {
    pendingApprovals: number
    openReports: number
    unreadChats: number
    unreadNotifications: number
}

type ChatRow = {
    student_id: number
    student_name: string
    student_email: string
    last_message?: string | null
    last_message_time?: string | null
    unread_count: number
}

type MeetingRow = {
    id: number
    topic: string
    medium?: string
    scheduled_at: string
    status: string
    other_party_name?: string
}

export default function AdvisorDashboardPage() {
    const [isLoading, setIsLoading] = useState(true)
    const [advisorName, setAdvisorName] = useState("Advisor")
    const [department, setDepartment] = useState("")
    const [counts, setCounts] = useState<AdvisorCounts>({
        pendingApprovals: 0,
        openReports: 0,
        unreadChats: 0,
        unreadNotifications: 0,
    })
    const [students, setStudents] = useState<StudentRow[]>([])
    const [chats, setChats] = useState<ChatRow[]>([])
    const [meetings, setMeetings] = useState<MeetingRow[]>([])
    const [actingId, setActingId] = useState<number | null>(null)

    const loadAll = useCallback(async () => {
        const token = localStorage.getItem("token")
        if (!token) {
            setIsLoading(false)
            return
        }
        const headers = { Authorization: `Bearer ${token}` }

        try {
            const [countsRes, studentsRes, chatsRes, meetingsRes, profileRes] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/advisor-counts`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/students`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/chat-list`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/meetings`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, { headers }),
            ])

            if (countsRes.ok) {
                const c = await countsRes.json()
                setCounts({
                    pendingApprovals: c.pendingApprovals ?? 0,
                    openReports: c.openReports ?? 0,
                    unreadChats: c.unreadChats ?? 0,
                    unreadNotifications: c.unreadNotifications ?? 0,
                })
            }

            if (studentsRes.ok) {
                const list = await studentsRes.json()
                setStudents(Array.isArray(list) ? list : [])
            }

            if (chatsRes.ok) {
                const list = await chatsRes.json()
                setChats(Array.isArray(list) ? list : [])
            }

            if (meetingsRes.ok) {
                const list = await meetingsRes.json()
                setMeetings(Array.isArray(list) ? list : [])
            }

            if (profileRes.ok) {
                const p = await profileRes.json()
                if (p.full_name) setAdvisorName(p.full_name)
                if (p.department) setDepartment(p.department)
            }
        } catch {
            toast.error("Could not load dashboard")
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        const updateFromStorage = () => {
            try {
                const raw = localStorage.getItem("user")
                if (raw) {
                    const u = JSON.parse(raw)
                    if (u.fullName) setAdvisorName(u.fullName)
                    if (u.department) setDepartment(u.department)
                }
            } catch { /* ignore */ }
        }
        updateFromStorage()
        window.addEventListener("advisor-user-updated", updateFromStorage)
        return () => window.removeEventListener("advisor-user-updated", updateFromStorage)
    }, [])

    useEffect(() => {
        loadAll()
    }, [loadAll])

    const approvedStudents = useMemo(
        () => students.filter((s) => s.status === "approved").length,
        [students]
    )

    const pendingList = useMemo(() => {
        return students
            .filter((s) => s.status === "pending")
            .sort((a, b) => {
                const ta = a.created_at ? new Date(a.created_at).getTime() : 0
                const tb = b.created_at ? new Date(b.created_at).getTime() : 0
                return tb - ta
            })
            .slice(0, 5)
    }, [students])

    const sortedChats = useMemo(() => {
        return [...chats].sort((a, b) => {
            if (a.unread_count !== b.unread_count) return b.unread_count - a.unread_count
            const ta = a.last_message_time ? new Date(a.last_message_time).getTime() : 0
            const tb = b.last_message_time ? new Date(b.last_message_time).getTime() : 0
            return tb - ta
        })
    }, [chats])

    const upcomingMeetings = useMemo(() => {
        const now = Date.now()
        return meetings
            .filter((m) => m.status === "accepted" && m.scheduled_at && new Date(m.scheduled_at).getTime() >= now - 15 * 60 * 1000)
            .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
            .slice(0, 4)
    }, [meetings])

    const firstName = advisorName.split(/\s+/)[0] || "Advisor"

    const studentStatusData = useMemo(() => {
        const map = new Map<string, number>()
        for (const s of students) {
            map.set(s.status, (map.get(s.status) || 0) + 1)
        }
        const order = ["approved", "pending", "rejected"]
        const base = order
            .filter((k) => map.has(k))
            .map((k) => ({ name: k, value: map.get(k) || 0 }))
        const extra = [...map.entries()]
            .filter(([k]) => !order.includes(k))
            .map(([k, v]) => ({ name: k, value: v }))
        return [...base, ...extra].filter((d) => d.value > 0)
    }, [students])

    const chatsUnreadData = useMemo(() => {
        return sortedChats
            .filter((c) => c.unread_count > 0)
            .slice(0, 6)
            .map((c) => ({
                name: (c.student_name || "Student").split(/\s+/)[0],
                unread: c.unread_count,
            }))
    }, [sortedChats])

    const meetingsTrendData = useMemo(() => {
        const now = new Date()
        const start = new Date(now)
        start.setHours(0, 0, 0, 0)

        const buckets = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start)
            d.setDate(d.getDate() + i)
            return {
                key: d.toISOString().slice(0, 10),
                label: d.toLocaleDateString(undefined, { weekday: "short" }),
                meetings: 0,
            }
        })

        const idx = new Map(buckets.map((b, i) => [b.key, i]))
        for (const m of meetings) {
            if (m.status !== "accepted") continue
            const key = new Date(m.scheduled_at).toISOString().slice(0, 10)
            const i = idx.get(key)
            if (i !== undefined) buckets[i].meetings += 1
        }
        return buckets
    }, [meetings])

    const updateStudentStatus = async (studentId: number, name: string, status: "approved" | "rejected") => {
        setActingId(studentId)
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/students/${studentId}/status`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status }),
            })
            if (response.ok) {
                toast.success(`${name} ${status === "approved" ? "approved" : "rejected"}`)
                setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, status } : s)))
                window.dispatchEvent(new Event("advisor-refresh-counts"))
                await loadAll()
            } else {
                const err = await response.json().catch(() => ({}))
                toast.error(err.message || "Could not update student")
            }
        } catch {
            toast.error("Network error")
        } finally {
            setActingId(null)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-muted-foreground">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <span className="text-sm font-semibold">Loading advisor workspace…</span>
            </div>
        )
    }

    return (
        <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                {/* Hero */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/15 p-8 lg:p-10 border-2 border-primary/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[45%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                        <div className="flex items-start gap-4">
                            <div className="p-4 rounded-3xl bg-white/25 backdrop-blur-xl border border-white/35 shadow-xl">
                                <BarChart3 className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <h1
                                    className="text-2xl lg:text-4xl font-black tracking-tighter"
                                    style={{ fontFamily: "var(--font-heading)" }}
                                >
                                    Hello, {firstName}
                                </h1>
                                <p className="text-muted-foreground mt-2 max-w-xl font-medium">
                                    {department ? `${department} · ` : ""}
                                    Your live overview: roster, approvals, reports, chats, and upcoming meetings.
                                </p>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {counts.unreadNotifications > 0 ? (
                                        <Badge className="rounded-full bg-red-500 text-white border-none font-bold">
                                            {counts.unreadNotifications} unread notification{counts.unreadNotifications !== 1 ? "s" : ""}
                                        </Badge>
                                    ) : null}
                                    {counts.unreadChats > 0 ? (
                                        <Badge variant="secondary" className="rounded-full font-bold">
                                            {counts.unreadChats} unread chat message{counts.unreadChats !== 1 ? "s" : ""}
                                        </Badge>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Button asChild className="h-12 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg">
                                <Link href="/advisor-dashboard/student-chats">
                                    Open chats
                                    <ChevronRight className="ml-1 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button asChild variant="outline" className="h-12 rounded-2xl font-bold border-2">
                                <Link href="/advisor-dashboard/approvals">Review queue</Link>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Live stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {[
                        {
                            label: "Active advisees",
                            value: approvedStudents,
                            sub: "Approved in your department",
                            icon: Users,
                            gradient: "from-blue-500 to-cyan-500",
                        },
                        {
                            label: "Pending approvals",
                            value: counts.pendingApprovals,
                            sub: "Awaiting your decision",
                            icon: UserCheck,
                            gradient: "from-orange-500 to-amber-500",
                        },
                        {
                            label: "Open reports",
                            value: counts.openReports,
                            sub: "Student help tickets",
                            icon: AlertCircle,
                            gradient: "from-indigo-500 to-violet-500",
                        },
                        {
                            label: "Unread in chats",
                            value: counts.unreadChats,
                            sub: "Across all student threads",
                            icon: MessageCircle,
                            gradient: "from-teal-500 to-emerald-500",
                        },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <Card className="border-2 shadow-lg hover:shadow-xl transition-shadow overflow-hidden rounded-[1.75rem]">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-3xl font-black tabular-nums">{stat.value}</p>
                                            <p className="text-xs font-black uppercase tracking-wide text-muted-foreground mt-1">{stat.label}</p>
                                            <p className="text-[11px] text-muted-foreground mt-2 leading-snug">{stat.sub}</p>
                                        </div>
                                        <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg shrink-0`}>
                                            <stat.icon className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Insights (charts) */}
                <div className="grid lg:grid-cols-3 gap-6">
                    <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                        <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                            <CardTitle className="text-lg font-black">Student status</CardTitle>
                            <CardDescription>Department roster breakdown</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div className="h-56">
                                {studentStatusData.length === 0 ? (
                                    <div className="h-full flex items-center justify-center text-sm text-muted-foreground font-medium">
                                        No students found.
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={studentStatusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={2}>
                                                {studentStatusData.map((d, i) => (
                                                    <Cell
                                                        key={d.name}
                                                        fill={["#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#a855f7"][i % 5]}
                                                    />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2 pt-2">
                                {studentStatusData.map((d) => (
                                    <Badge key={d.name} variant="secondary" className="rounded-full font-bold">
                                        {d.name}: {d.value}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                        <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                            <CardTitle className="text-lg font-black">Unread chats</CardTitle>
                            <CardDescription>Top conversations with pending replies</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div className="h-56">
                                {chatsUnreadData.length === 0 ? (
                                    <div className="h-full flex items-center justify-center text-sm text-muted-foreground font-medium">
                                        No unread messages.
                                    </div>
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chatsUnreadData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                                            <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                                            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                                            <RechartsTooltip />
                                            <Bar dataKey="unread" radius={[10, 10, 0, 0]} fill="#ef4444" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                            <Button asChild variant="outline" className="w-full mt-3 rounded-2xl h-11 font-bold border-2">
                                <Link href="/advisor-dashboard/student-chats">Open chats</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                        <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                            <CardTitle className="text-lg font-black">Meetings (7 days)</CardTitle>
                            <CardDescription>Confirmed meetings trend</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div className="h-56">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={meetingsTrendData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                                        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                                        <RechartsTooltip />
                                        <Line type="monotone" dataKey="meetings" stroke="#3b82f6" strokeWidth={3} dot={{ r: 3 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <Button asChild variant="outline" className="w-full mt-3 rounded-2xl h-11 font-bold border-2">
                                <Link href="/advisor-dashboard/student-chats">Manage meetings</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Pending approvals */}
                    <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                        <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-orange-500/15">
                                        <UserCheck className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg font-black">Pending approvals</CardTitle>
                                        <CardDescription>New students in your department</CardDescription>
                                    </div>
                                </div>
                                <Badge className="bg-orange-500 text-white border-none font-black">{counts.pendingApprovals}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 space-y-2">
                            {pendingList.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-8 text-center font-medium">No pending signups — you&apos;re caught up.</p>
                            ) : (
                                pendingList.map((student) => (
                                    <div
                                        key={student.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-muted/40 border border-border/50"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Avatar className="h-11 w-11 border-2 border-primary/20 shrink-0">
                                                <AvatarFallback className="font-black text-xs bg-primary/10">
                                                    {student.full_name
                                                        .split(/\s+/)
                                                        .map((w) => w[0])
                                                        .join("")
                                                        .slice(0, 2)
                                                        .toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0">
                                                <p className="font-bold truncate">{student.full_name}</p>
                                                <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                                                {student.created_at ? (
                                                    <p className="text-[10px] font-bold text-muted-foreground/70 mt-1 uppercase tracking-wider">
                                                        {formatDistanceToNow(new Date(student.created_at), { addSuffix: true })}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="rounded-xl font-bold border-2"
                                                disabled={actingId === student.id}
                                                onClick={() => updateStudentStatus(student.id, student.full_name, "rejected")}
                                            >
                                                Decline
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="rounded-xl bg-green-600 hover:bg-green-700 font-black"
                                                disabled={actingId === student.id}
                                                onClick={() => updateStudentStatus(student.id, student.full_name, "approved")}
                                            >
                                                {actingId === student.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                            <Button asChild variant="outline" className="w-full mt-2 rounded-2xl h-11 font-bold border-2">
                                <Link href="/advisor-dashboard/approvals">
                                    Full approvals page
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Upcoming meetings + chats snapshot */}
                    <div className="space-y-6">
                        <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                            <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-emerald-500/15">
                                        <Video className="h-5 w-5 text-emerald-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg font-black">Upcoming meetings</CardTitle>
                                        <CardDescription>Accepted sessions from advisor chat</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3">
                                {upcomingMeetings.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-6 text-center font-medium">
                                        No upcoming confirmed meetings. Schedule from student chats.
                                    </p>
                                ) : (
                                    upcomingMeetings.map((m) => (
                                        <div
                                            key={m.id}
                                            className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-muted/35 border border-border/40"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-bold truncate">{m.topic}</p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {m.other_party_name ? `With ${m.other_party_name}` : "Student meeting"}
                                                    {m.medium ? ` · ${m.medium}` : ""}
                                                </p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-[11px] font-black text-primary flex items-center justify-end gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {formatDistanceToNow(new Date(m.scheduled_at), { addSuffix: true })}
                                                </p>
                                                <p className="text-[10px] text-muted-foreground tabular-nums mt-0.5">
                                                    {new Date(m.scheduled_at).toLocaleString(undefined, {
                                                        dateStyle: "medium",
                                                        timeStyle: "short",
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <Button asChild variant="outline" className="w-full rounded-2xl h-11 font-bold border-2">
                                    <Link href="/advisor-dashboard/student-chats">Manage in chats</Link>
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
                            <CardHeader className="pb-2 border-b border-border/40 bg-muted/20">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-teal-500/15">
                                            <MessageCircle className="h-5 w-5 text-teal-600" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg font-black">Recent conversations</CardTitle>
                                            <CardDescription>Unread first</CardDescription>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="font-black">
                                        {chats.length} threads
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 space-y-2">
                                {sortedChats.slice(0, 5).map((c) => (
                                    <Link
                                        key={c.student_id}
                                        href="/advisor-dashboard/student-chats"
                                        className="flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-muted/60 border border-transparent hover:border-border/60 transition-all"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold truncate">{c.student_name}</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {c.last_message || "No messages yet"}
                                            </p>
                                        </div>
                                        {c.unread_count > 0 ? (
                                            <Badge className="bg-red-500 text-white border-none shrink-0">{c.unread_count}</Badge>
                                        ) : (
                                            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                                        )}
                                    </Link>
                                ))}
                                {sortedChats.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-6 text-center font-medium">
                                        No approved students with chat history yet.
                                    </p>
                                ) : null}
                                <Button asChild className="w-full rounded-2xl h-11 font-black uppercase tracking-wider text-xs">
                                    <Link href="/advisor-dashboard/student-chats">Open student chats</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
