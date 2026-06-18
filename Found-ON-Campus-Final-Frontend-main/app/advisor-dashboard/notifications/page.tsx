"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import {
    Bell,
    Clock,
    Calendar,
    AlertCircle,
    MessageSquare,
    Zap,
    CheckCircle2,
    Trash2,
    Search,
    Filter,
    UserPlus,
    Settings,
    CircleDot,
} from "lucide-react"

interface NotificationItem {
    id: number
    type: string
    title: string
    message: string
    priority: string
    is_read: boolean
    created_at: string
}

/** Backend: signup pending uses type system + title "New student awaiting approval" */
function isSignupRequestNotification(n: NotificationItem) {
    if (n.type !== "system") return false
    const h = `${n.title} ${n.message}`.toLowerCase()
    return (
        h.includes("awaiting approval") ||
        h.includes("new student") ||
        h.includes("pending approval")
    )
}

function isAccountOrGeneralSystemNotification(n: NotificationItem) {
    return n.type === "system" && !isSignupRequestNotification(n)
}

function isStudentReportNotification(n: NotificationItem) {
    return n.type === "help"
}

function isStudentChatNotification(n: NotificationItem) {
    return n.type === "advisor"
}

function isMeetingNotification(n: NotificationItem) {
    if (n.type === "exam") return true
    const h = `${n.title} ${n.message}`.toLowerCase()
    return h.includes("meeting request") || h.includes("meeting:")
}

function matchesAdvisorCategoryFilter(n: NotificationItem, filterId: string): boolean {
    switch (filterId) {
        case "all":
            return true
        case "unread":
            return !n.is_read
        case "signup":
            return isSignupRequestNotification(n)
        case "reports":
            return isStudentReportNotification(n)
        case "messages":
            return isStudentChatNotification(n)
        case "meetings":
            return isMeetingNotification(n)
        case "account":
            return isAccountOrGeneralSystemNotification(n)
        default:
            return false
    }
}

function getAdvisorNotificationVisual(n: NotificationItem) {
    if (isSignupRequestNotification(n))
        return { icon: UserPlus, color: "text-orange-600", bg: "bg-orange-500/10" }
    if (isMeetingNotification(n))
        return { icon: Calendar, color: "text-amber-600", bg: "bg-amber-500/10" }
    if (isStudentReportNotification(n))
        return { icon: AlertCircle, color: "text-blue-600", bg: "bg-blue-500/10" }
    if (isStudentChatNotification(n))
        return { icon: MessageSquare, color: "text-teal-600", bg: "bg-teal-500/10" }
    if (isAccountOrGeneralSystemNotification(n))
        return { icon: Settings, color: "text-violet-600", bg: "bg-violet-500/10" }
    return { icon: Zap, color: "text-muted-foreground", bg: "bg-muted/60" }
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([])
    const [filter, setFilter] = useState("all")
    const [searchQuery, setSearchQuery] = useState("")
    const [isLoading, setIsLoading] = useState(true)

    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            const data = await response.json()
            setNotifications(data)
        } catch (err) {
            console.error("Fetch notifications error:", err)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchNotifications()
    }, [])

    const markAsRead = async (id: number) => {
        try {
            const token = localStorage.getItem("token")
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n))
        } catch (err) {
            toast.error("Failed to mark as read")
        }
    }

    const markAllAsRead = async () => {
        try {
            const token = localStorage.getItem("token")
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/mark-all-read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            setNotifications(notifications.map(n => ({ ...n, is_read: true })))
            toast.success("All notifications marked as read")
        } catch (err) {
            toast.error("Failed to update status")
        }
    }

    const deleteNotification = async (id: number) => {
        try {
            const token = localStorage.getItem("token")
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            setNotifications(notifications.filter(n => n.id !== id))
            toast.info("Notification removed")
        } catch (err) {
            toast.error("Failed to delete notification")
        }
    }

    const filteredNotifications = notifications.filter((n) => {
        const matchesFilter = matchesAdvisorCategoryFilter(n, filter)
        const matchesSearch =
            n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.message.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesFilter && matchesSearch
    })

    const filterRows = [
        {
            id: "all" as const,
            label: "All alerts",
            icon: Bell,
            count: notifications.length,
        },
        {
            id: "unread" as const,
            label: "Unread",
            icon: CircleDot,
            count: notifications.filter((n) => !n.is_read).length,
        },
        {
            id: "signup" as const,
            label: "Signup requests",
            icon: UserPlus,
            count: notifications.filter((n) => isSignupRequestNotification(n)).length,
        },
        {
            id: "reports" as const,
            label: "Student reports",
            icon: AlertCircle,
            count: notifications.filter((n) => isStudentReportNotification(n)).length,
        },
        {
            id: "messages" as const,
            label: "Student messages",
            icon: MessageSquare,
            count: notifications.filter((n) => isStudentChatNotification(n)).length,
        },
        {
            id: "meetings" as const,
            label: "Meeting requests",
            icon: Calendar,
            count: notifications.filter((n) => isMeetingNotification(n)).length,
        },
        {
            id: "account" as const,
            label: "Profile & system",
            icon: Settings,
            count: notifications.filter((n) => isAccountOrGeneralSystemNotification(n)).length,
        },
    ]

    return (
        <div className="p-4 lg:p-8 space-y-8 mx-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
            >
                {/* Modern Header */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-card p-8 lg:p-12 border-2 shadow-2xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-40" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="p-4 rounded-3xl bg-primary/10 border border-primary/20 shadow-xl">
                                <Bell className="h-10 w-10 text-primary animate-ring" />
                            </div>
                            <div>
                                <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-2" style={{ fontFamily: "var(--font-heading)" }}>
                                    Notification Center
                                </h1>
                                <p className="text-lg text-muted-foreground">
                                    Department-scoped alerts: pending signups, student reports, chat, meeting requests, and your own profile updates.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button onClick={markAllAsRead} variant="outline" className="rounded-xl h-12 font-bold hover:bg-primary/5">
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Mark all read
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Sidebar Filters */}
                    <div className="lg:col-span-3 space-y-6">
                        <Card className="border-2 shadow-xl bg-card/50 backdrop-blur-md rounded-[2rem] overflow-hidden">
                            <div className="p-6 border-b bg-muted/30">
                                <h3 className="font-bold flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-primary" />
                                    Filter by Category
                                </h3>
                            </div>
                            <CardContent className="p-3 space-y-1">
                                {filterRows.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setFilter(item.id)}
                                        className={`w-full flex items-center justify-between p-3.5 rounded-xl transition-all group ${filter === item.id
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className="h-4 w-4" />
                                            <span className="font-bold text-sm tracking-tight">{item.label}</span>
                                        </div>
                                        {item.count > 0 && (
                                            <Badge className={`rounded-lg ${filter === item.id ? "bg-white/20 text-white" : "bg-primary/10 text-primary border-none"}`}>
                                                {item.count}
                                            </Badge>
                                        )}
                                    </button>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Notifications List */}
                    <div className="lg:col-span-9 space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <Badge variant="secondary" className="px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest bg-muted border-none text-foreground">
                                {filteredNotifications.length} Notifications Listed
                            </Badge>
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search alerts..."
                                    className="h-10 pl-10 pr-4 bg-muted/50 border border-border/50 rounded-xl text-sm w-64 focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                            <div className="space-y-4 pb-8">
                                <AnimatePresence mode="popLayout">
                                    {filteredNotifications.map((notif) => {
                                        const config = getAdvisorNotificationVisual(notif)
                                        return (
                                            <motion.div
                                                key={notif.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                layout
                                            >
                                                <Card 
                                                    className={`group border-2 transition-all duration-300 rounded-[1.5rem] overflow-hidden hover:shadow-2xl cursor-pointer ${!notif.is_read ? "border-primary/20 bg-primary/5 shadow-primary/5 shadow-lg" : "border-border/40 bg-card/60"}`}
                                                    onClick={() => !notif.is_read && markAsRead(notif.id)}
                                                >
                                                    <div className="flex items-start lg:items-center gap-6 p-6">
                                                        <div className={`p-4 rounded-2xl ${config.bg} ${config.color} shadow-inner shrink-0 scale-110`}>
                                                            <config.icon className="h-6 w-6" />
                                                        </div>
                                                        <div className="flex-1 space-y-1.5 min-w-0">
                                                            <div className="flex items-center gap-3">
                                                                <h3 className={`font-bold text-sm leading-tight truncate ${notif.is_read ? "text-foreground/80" : "text-foreground"}`}>
                                                                    {notif.title}
                                                                </h3>
                                                                {notif.priority === "high" && (
                                                                    <Badge className="bg-red-500 text-white border-none font-black text-[9px] uppercase tracking-wider px-2 h-5">
                                                                        Urgent
                                                                    </Badge>
                                                                )}
                                                                {!notif.is_read && (
                                                                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                                                )}
                                                            </div>
                                                            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                                                                {notif.message}
                                                            </p>
                                                            <div className="flex items-center gap-4 pt-1">
                                                                <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tighter flex items-center gap-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                                                                className="h-10 w-10 rounded-full hover:bg-red-500/10 hover:text-red-500"
                                                            >
                                                                <Trash2 className="h-5 w-5" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </Card>
                                            </motion.div>
                                        )
                                    })}

                                    {filteredNotifications.length === 0 && !isLoading && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-center py-24 bg-card/40 rounded-[2.5rem] border-2 border-dashed border-border/60"
                                        >
                                            <div className="h-20 w-20 rounded-full bg-muted/40 flex items-center justify-center mx-auto mb-6">
                                                <Bell className="h-10 w-10 text-muted-foreground/40" />
                                            </div>
                                            <h3 className="text-xl font-bold opacity-40">All Caught Up!</h3>
                                            <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                                                No new notifications in this category. You're completely up to date.
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            </motion.div>
            <style jsx global>{`
                @keyframes ring {
                  0% { transform: rotate(0); }
                  5% { transform: rotate(15deg); }
                  10% { transform: rotate(-15deg); }
                  15% { transform: rotate(10deg); }
                  20% { transform: rotate(-10deg); }
                  25% { transform: rotate(0); }
                  100% { transform: rotate(0); }
                }
                .animate-ring {
                  animation: ring 3s infinite ease-in-out;
                }
            `}</style>
        </div>
    )
}
