"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import io from "socket.io-client"
import { formatDistanceToNow } from "date-fns"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    UserCheck,
    BarChart3,
    Settings,
    Bell,
    LogOut,
    Menu,
    ChevronLeft,
    Sparkles,
    AlertCircle,
    Calendar,
    MessageCircle,
    MessageSquare,
    Clock,
    BookOpen,
} from "lucide-react"

type AdvisorCounts = {
    pendingApprovals: number
    openReports: number
    unreadChats: number
    unreadNotifications: number
}

type NotifRow = {
    id: number
    type: string
    title: string
    message: string
    is_read: boolean
    created_at: string
}

const defaultCounts: AdvisorCounts = {
    pendingApprovals: 0,
    openReports: 0,
    unreadChats: 0,
    unreadNotifications: 0,
}

function notifVisual(type: string) {
    switch (type) {
        case "help":
            return { className: "bg-blue-500/10 text-blue-500", icon: BookOpen as typeof Sparkles }
        case "exam":
        case "deadline":
            return { className: "bg-orange-500/10 text-orange-500", icon: Clock }
        case "advisor":
            return { className: "bg-blue-500/10 text-blue-500", icon: MessageSquare }
        case "system":
            return { className: "bg-purple-500/10 text-purple-500", icon: Sparkles }
        default:
            return { className: "bg-primary/10 text-primary", icon: Sparkles }
    }
}

export default function AdvisorDashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [notificationOpen, setNotificationOpen] = useState(false)
    const [counts, setCounts] = useState<AdvisorCounts>(defaultCounts)
    const [recentNotifications, setRecentNotifications] = useState<NotifRow[]>([])
    const [userLabel, setUserLabel] = useState({ name: "Advisor", dept: "" })
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

    const { logout } = useAuth()

    const fetchAdvisorCounts = useCallback(async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/advisor-counts`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await response.json()
            if (response.ok) {
                setCounts({
                    pendingApprovals: data.pendingApprovals ?? 0,
                    openReports: data.openReports ?? 0,
                    unreadChats: data.unreadChats ?? 0,
                    unreadNotifications: data.unreadNotifications ?? 0,
                })
            }
        } catch {
            /* ignore */
        }
    }, [])

    const fetchRecentNotifications = useCallback(async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await response.json()
            if (response.ok) {
                setRecentNotifications(Array.isArray(data) ? data.slice(0, 8) : [])
            }
        } catch {
            /* ignore */
        }
    }, [])

    useEffect(() => {
        try {
            const raw = localStorage.getItem("user")
            if (raw) {
                const u = JSON.parse(raw)
                setUserLabel({
                    name: u.fullName || u.full_name || "Advisor",
                    dept: u.department || "",
                })
            }
        } catch {
            /* ignore */
        }
    }, [])

    useEffect(() => {
        fetchAdvisorCounts()
        fetchRecentNotifications()
    }, [fetchAdvisorCounts, fetchRecentNotifications])

    useEffect(() => {
        const onRefresh = () => {
            fetchAdvisorCounts()
            fetchRecentNotifications()
        }
        const onUserUpdate = () => {
            try {
                const raw = localStorage.getItem("user")
                if (raw) {
                    const u = JSON.parse(raw)
                    setUserLabel({
                        name: u.fullName || u.full_name || "Advisor",
                        dept: u.department || "",
                    })
                }
            } catch { /* ignore */ }
        }
        window.addEventListener("advisor-refresh-counts", onRefresh)
        window.addEventListener("advisor-user-updated", onUserUpdate)
        return () => {
            window.removeEventListener("advisor-refresh-counts", onRefresh)
            window.removeEventListener("advisor-user-updated", onUserUpdate)
        }
    }, [fetchAdvisorCounts, fetchRecentNotifications])

    useEffect(() => {
        const token = localStorage.getItem("token")
        const userStr = localStorage.getItem("user")
        if (!token || !userStr) return

        const user = JSON.parse(userStr)
        const socket = io(process.env.NEXT_PUBLIC_API_URL || "https://found-on-campus-backend.onrender.com", {
            auth: { token },
        })

        socket.on("connect", () => {
            socket.emit("join_room", user.id)
        })

        const refresh = () => {
            fetchAdvisorCounts()
            fetchRecentNotifications()
        }

        socket.on("new_notification", (notif: NotifRow) => {
            setRecentNotifications((prev) => [notif, ...prev].slice(0, 8))
            fetchAdvisorCounts()
            if (pathname !== "/advisor-dashboard/notifications") {
                toast(notif.title, {
                    description: notif.message,
                    icon: <Bell className="h-4 w-4 text-primary" />,
                    action: {
                        label: "Open",
                        onClick: () => router.push("/advisor-dashboard/notifications"),
                    },
                })
            }
        })

        socket.on("notification_updated", refresh)
        socket.on("notification_deleted", refresh)
        socket.on("notifications_marked_all_read", refresh)

        socket.on("new_message", (msg: { sender_id: number }) => {
            if (msg.sender_id !== user.id) {
                fetchAdvisorCounts()
            }
        })

        socket.on("messages_marked_read", () => {
            fetchAdvisorCounts()
        })

        return () => {
            socket.disconnect()
        }
    }, [fetchAdvisorCounts, fetchRecentNotifications, pathname, router])

    useEffect(() => {
        if (
            pathname === "/advisor-dashboard/student-chats" ||
            pathname === "/advisor-dashboard/reports" ||
            pathname === "/advisor-dashboard/approvals"
        ) {
            fetchAdvisorCounts()
        }
    }, [pathname, fetchAdvisorCounts])

    const markAllNotificationsRead = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/mark-all-read`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
            })
            if (response.ok) {
                setRecentNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
                await fetchAdvisorCounts()
                toast.success("All notifications marked read")
            }
        } catch {
            toast.error("Could not update notifications")
        }
    }

    const handleLogout = () => {
        setIsLogoutModalOpen(true)
    }

    const confirmLogout = () => {
        logout()
        setIsLogoutModalOpen(false)
    }

    const badgeStr = (n: number) => (n > 99 ? "99+" : n > 0 ? String(n) : null)

    const menuItems = useMemo(
        () => [
            { id: "dashboard", label: "Dashboard", icon: BarChart3, href: "/advisor-dashboard", badge: null as string | null },
            {
                id: "approvals",
                label: "Pending Approvals",
                icon: UserCheck,
                href: "/advisor-dashboard/approvals",
                badge: badgeStr(counts.pendingApprovals),
            },
            {
                id: "reports",
                label: "Student Reports",
                icon: AlertCircle,
                href: "/advisor-dashboard/reports",
                badge: badgeStr(counts.openReports),
            },
            { id: "schedule", label: "My Schedule", icon: Calendar, href: "/advisor-dashboard/schedule", badge: null },
            {
                id: "student-chats",
                label: "Student Chats",
                icon: MessageCircle,
                href: "/advisor-dashboard/student-chats",
                badge: badgeStr(counts.unreadChats),
            },
            {
                id: "notifications",
                label: "Notifications",
                icon: Bell,
                href: "/advisor-dashboard/notifications",
                badge: badgeStr(counts.unreadNotifications),
            },
            { id: "settings", label: "Settings", icon: Settings, href: "/advisor-dashboard/settings", badge: null },
        ],
        [counts]
    )

    const isActive = (href: string) => {
        if (href === "/advisor-dashboard") {
            return pathname === "/advisor-dashboard"
        }
        return pathname === href || pathname.startsWith(`${href}/`)
    }

    const initials = userLabel.name
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "A"

    const navBellCount = counts.unreadNotifications

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
            <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
                <div className="flex h-16 items-center justify-between px-2 lg:px-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:flex hidden hover:bg-primary/10"
                        >
                            {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl overflow-hidden bg-white flex items-center justify-center">
                                <Image src="/apple-icon.png" alt="Found On Campus" width={40} height={40} className="object-contain" />
                            </div>
                            <div className="hidden sm:block">
                                <h2 className="text-lg font-black tracking-tight">Found On Campus</h2>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Advisor Portal</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 rounded-xl">
                                    <Bell className="h-5 w-5" />
                                    {navBellCount > 0 ? (
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-background">
                                            {navBellCount > 99 ? "99+" : navBellCount}
                                        </span>
                                    ) : null}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                className="w-[min(100vw-1.5rem,22rem)] sm:w-96 p-0 rounded-[1.5rem] border-2 shadow-2xl overflow-hidden mt-2"
                                align="end"
                                sideOffset={8}
                            >
                                <div className="flex items-center justify-between gap-3 p-4 border-b bg-muted/30">
                                    <h3 className="font-bold flex items-center gap-2">
                                        <Bell className="h-4 w-4 shrink-0 text-primary" />
                                        Alerts
                                    </h3>
                                    <Button
                                        onClick={markAllNotificationsRead}
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 shrink-0 text-xs font-bold text-primary hover:bg-primary/10"
                                        disabled={navBellCount === 0}
                                    >
                                        Mark all read
                                    </Button>
                                </div>
                                <ScrollArea className="h-[350px]">
                                    <div className="p-2 space-y-1">
                                        {recentNotifications.length === 0 ? (
                                            <p className="p-6 text-center text-sm text-muted-foreground font-medium">No notifications yet</p>
                                        ) : (
                                            recentNotifications.map((notification) => {
                                                const v = notifVisual(notification.type)
                                                const Icon = v.icon
                                                return (
                                                    <div
                                                        key={notification.id}
                                                        onClick={() => {
                                                            setNotificationOpen(false)
                                                            router.push("/advisor-dashboard/notifications")
                                                        }}
                                                        className={`p-3 rounded-xl cursor-pointer transition-all ${
                                                            notification.is_read ? "bg-background" : "bg-primary/5"
                                                        } hover:bg-muted mb-1 flex items-start gap-3 border border-transparent hover:border-border overflow-hidden`}
                                                    >
                                                        <div className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${v.className}`}>
                                                            <Icon className="h-4 w-4" />
                                                        </div>
                                                        <div className="min-w-0 flex-1 overflow-hidden">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <p className="font-bold text-sm leading-snug text-foreground break-words line-clamp-2">
                                                                    {notification.title}
                                                                </p>
                                                                {!notification.is_read ? (
                                                                    <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                                                                ) : null}
                                                            </div>
                                                            <p className="text-xs text-muted-foreground mt-1 break-words line-clamp-3 leading-relaxed">
                                                                {notification.message.length > 90 ? notification.message.slice(0, 90) + "..." : notification.message}
                                                            </p>
                                                            <p className="text-[10px] text-muted-foreground/60 mt-1.5 font-bold">
                                                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )
                                            })
                                        )}
                                    </div>
                                </ScrollArea>
                                <div className="p-2 border-t bg-muted/10">
                                    <Button asChild variant="ghost" className="w-full text-sm font-bold text-primary hover:bg-primary/10" size="sm">
                                        <Link href="/advisor-dashboard/notifications">Notification center</Link>
                                    </Button>
                                </div>
                            </PopoverContent>
                        </Popover>

                        <div className="flex items-center gap-3 pl-3 border-l">
                            <Avatar className="h-9 w-9 border-2 border-primary/20">
                                <AvatarImage src="" />
                                <AvatarFallback className="text-xs font-black bg-primary/10">{initials}</AvatarFallback>
                            </Avatar>
                            <div className="hidden lg:block">
                                <p className="text-sm font-bold truncate max-w-[10rem]">{userLabel.name}</p>
                                <p className="text-xs text-muted-foreground truncate max-w-[10rem]">{userLabel.dept || "Advisor"}</p>
                            </div>
                            <Button onClick={handleLogout} variant="ghost" size="icon" className="hover:bg-red-500/10 hover:text-red-500 rounded-xl">
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                <motion.aside
                    initial={false}
                    animate={{ width: sidebarOpen ? 280 : 80 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="hidden lg:block sticky top-16 h-[calc(100vh-4rem)] border-r border-border/40 bg-background/60 backdrop-blur-xl overflow-hidden"
                >
                    <div className="flex flex-col h-full">
                        <ScrollArea className="flex-1">
                            <nav className="p-3 space-y-1">
                                <TooltipProvider delayDuration={0}>
                                    {menuItems.map((item) => {
                                        const Icon = item.icon
                                        const active = isActive(item.href)
                                        return (
                                            <Tooltip key={item.id}>
                                                <TooltipTrigger asChild>
                                                    <Link href={item.href}>
                                                        <motion.div
                                                            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
                                                                active
                                                                    ? "bg-gradient-to-r from-primary/15 to-secondary/15 text-primary shadow-sm"
                                                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                                                            }`}
                                                            whileHover={{ x: sidebarOpen ? 4 : 0 }}
                                                            whileTap={{ scale: 0.98 }}
                                                        >
                                                            <div
                                                                className={`relative p-1.5 rounded-lg shrink-0 transition-all ${
                                                                    active
                                                                        ? "bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 shadow-md"
                                                                        : "bg-muted/40 group-hover:bg-primary/5 group-hover:shadow-inner"
                                                                }`}
                                                            >
                                                                <Icon className={`h-4 w-4 ${active ? "text-primary" : "group-hover:text-primary transition-colors"}`} />
                                                                {active ? (
                                                                    <motion.div
                                                                        layoutId="activeIndicator"
                                                                        className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary border-2 border-background shadow-primary shadow-sm"
                                                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                                                    />
                                                                ) : null}
                                                            </div>
                                                            <AnimatePresence>
                                                                {sidebarOpen ? (
                                                                    <motion.div
                                                                        initial={{ opacity: 0, width: 0 }}
                                                                        animate={{ opacity: 1, width: "auto" }}
                                                                        exit={{ opacity: 0, width: 0 }}
                                                                        className="flex items-center justify-between flex-1 min-w-0"
                                                                    >
                                                                        <span
                                                                            className={`font-black uppercase tracking-tighter text-xs whitespace-nowrap ${
                                                                                active ? "text-primary" : "opacity-70 group-hover:opacity-100 transition-opacity"
                                                                            }`}
                                                                        >
                                                                            {item.label}
                                                                        </span>
                                                                        {item.badge ? (
                                                                            <Badge className="ml-2 h-5 min-w-[20px] px-1.5 bg-red-500 text-white border-none text-[10px] font-black">
                                                                                {item.badge}
                                                                            </Badge>
                                                                        ) : null}
                                                                    </motion.div>
                                                                ) : null}
                                                            </AnimatePresence>
                                                            {active && sidebarOpen ? (
                                                                <motion.div
                                                                    layoutId="activeBar"
                                                                    className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary rounded-r-full shadow-lg shadow-primary/20"
                                                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                                                />
                                                            ) : null}
                                                        </motion.div>
                                                    </Link>
                                                </TooltipTrigger>
                                                {!sidebarOpen ? (
                                                    <TooltipContent
                                                        side="right"
                                                        className="ml-2 bg-popover text-popover-foreground border-2 shadow-xl font-black uppercase tracking-tighter text-xs px-3 py-1.5"
                                                    >
                                                        {item.label}
                                                        {item.badge ? (
                                                            <Badge className="ml-2 bg-red-500 text-white">{item.badge}</Badge>
                                                        ) : null}
                                                    </TooltipContent>
                                                ) : null}
                                            </Tooltip>
                                        )
                                    })}
                                </TooltipProvider>
                            </nav>
                        </ScrollArea>

                        <div className="p-4 border-t border-border/40">
                            <AnimatePresence>
                                {sidebarOpen ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20"
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black text-sm">
                                                {initials}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-black truncate">{userLabel.name}</p>
                                                <p className="text-[10px] text-muted-foreground font-bold uppercase truncate">{userLabel.dept || "Department"}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-center">
                                            <div className="p-2 rounded-lg bg-background/50">
                                                <p className="text-lg font-black text-primary">{counts.pendingApprovals}</p>
                                                <p className="text-[9px] font-bold uppercase opacity-60">Pending</p>
                                            </div>
                                            <div className="p-2 rounded-lg bg-background/50">
                                                <p className="text-lg font-black text-secondary">{counts.openReports}</p>
                                                <p className="text-[9px] font-bold uppercase opacity-60">Reports</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center">
                                        <div className="h-10 w-10 rounded-xl overflow-hidden bg-white border border-primary/30 flex items-center justify-center">
                                            <Image src="/apple-icon.png" alt="Found On Campus" width={40} height={40} className="object-contain" />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.aside>

                <main className="flex-1 transition-all duration-300 relative">{children}</main>
            </div>

            <Dialog open={isLogoutModalOpen} onOpenChange={setIsLogoutModalOpen}>
                <DialogContent className="sm:max-w-[400px] rounded-[2rem] border-2 border-red-500/15">
                    <DialogHeader className="items-center text-center">
                        <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                            <LogOut className="h-8 w-8 text-red-500" />
                        </div>
                        <DialogTitle className="text-2xl font-black tracking-tight">Log out?</DialogTitle>
                        <DialogDescription className="font-medium text-muted-foreground pt-2">
                            Are you sure you want to end your advisor session? You will need to sign in again to open the portal.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setIsLogoutModalOpen(false)}
                            className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs border-2"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmLogout}
                            className="flex-1 rounded-xl h-12 bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-red-500/20"
                        >
                            Yes, log out
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
