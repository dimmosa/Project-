"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import io from "socket.io-client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import { useAuth } from "@/components/auth-provider"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  GraduationCap,
  BookOpen,
  FileText,
  Calendar as CalendarIcon,
  Sparkles,
  Star,
  ChartBar,
  MessageCircle,
  Settings,
  HelpCircle,
  Home,
  Bell,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Search,
  User,
  Clock,
  AlertCircle,
  Zap,
  Tag,
  Brain,
  Bot,
  Layers,
  Rocket,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { logout } = useAuth()

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [unreadAdvisorMessages, setUnreadAdvisorMessages] = useState(0)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [recentNotifications, setRecentNotifications] = useState<any[]>([])
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (pathname === "/dashboard/advisor-chat") {
      setUnreadAdvisorMessages(0)
    }
    if (pathname === "/dashboard/notifications") {
      setUnreadNotifications(0)
    }
  }, [pathname])

  const fetchRecentNotifications = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setRecentNotifications(data.slice(0, 8))
        setUnreadNotifications(data.filter((n: any) => !n.is_read).length)
      }
    } catch (err) {
      console.error("Recent notifications fetch error:", err)
    }
  }

  useEffect(() => {
    fetchRecentNotifications()
  }, [])

  const fetchUnreadCount = async () => {
    if (pathname === "/dashboard/advisor-chat") return;
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/status`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setUnreadAdvisorMessages(data.unreadCount || 0)
      }
    } catch (err) {
      console.error("Unread fetch error:", err)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    const userStr = localStorage.getItem("user")
    if (!token || !userStr) return

    const user = JSON.parse(userStr)
    const socket = io(process.env.NEXT_PUBLIC_API_URL || "https://found-on-campus-backend.onrender.com", {
      auth: { token }
    })

    socket.on("connect", () => {
      socket.emit("join_room", user.id)
    })

    socket.on("new_message", (msg) => {
      if (msg.sender_id !== user.id && pathname !== "/dashboard/advisor-chat") {
        setUnreadAdvisorMessages(prev => prev + 1)
      }
    })

    socket.on("messages_marked_read", () => {
      setUnreadAdvisorMessages(0)
    })

    socket.on("notification_updated", ({ id, is_read }) => {
      setRecentNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read } : n))
      fetchRecentNotifications()
    })

    socket.on("notifications_marked_all_read", () => {
      setRecentNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadNotifications(0)
    })

    socket.on("notification_deleted", ({ id }) => {
      setRecentNotifications(prev => prev.filter(n => n.id !== id))
      fetchRecentNotifications()
    })

    socket.on("new_notification", (notif) => {
      setRecentNotifications(prev => [notif, ...prev].slice(0, 8))
      if (pathname !== "/dashboard/notifications") {
        setUnreadNotifications(prev => prev + 1)
      }
      toast(notif.title, {
        description: notif.message,
        icon: <Bell className="h-4 w-4 text-primary" />,
        action: {
          label: "View",
          onClick: () => router.push("/dashboard/notifications")
        }
      })
    })

    fetchUnreadCount()
    fetchRecentNotifications()

    return () => {
      socket.disconnect()
    }
  }, [pathname])

  const handleLogout = () => {
    setIsLogoutModalOpen(true)
  }

  const confirmLogout = () => {
    logout()
    setIsLogoutModalOpen(false)
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, href: "/dashboard" },
    { id: "courses", label: "Courses", icon: BookOpen, href: "/dashboard/courses" },
    { id: "assignments", label: "Assignments", icon: FileText, href: "/dashboard/assignments" },
    { id: "schedule", label: "Schedule", icon: CalendarIcon, href: "/dashboard/schedule" },
    { id: "study-path", label: "AI Study Path", icon: Rocket, href: "/dashboard/study-path" },
    { id: "quizzes", label: "AI Quizzes", icon: Brain, href: "/dashboard/quizzes" },
    { id: "resources", label: "Resource Vault", icon: Layers, href: "/dashboard/resources" },
    { id: "advisor", label: "AI Chatbot", icon: Bot, href: "/dashboard/advisor" },
    { id: "advisor-chat", label: "Advisor Chat", icon: MessageCircle, href: "/dashboard/advisor-chat" },
    { id: "notifications", label: "Notifications", icon: Bell, href: "/dashboard/notifications" },
    { id: "lost-found", label: "Lost & Found", icon: Search, href: "/dashboard/lost-found" },
    { id: "marketplace", label: "Marketplace", icon: Tag, href: "/dashboard/marketplace" },
    { id: "settings", label: "Settings", icon: Settings, href: "/dashboard/settings" },
    { id: "help", label: "Help & Support", icon: HelpCircle, href: "/dashboard/help" },
  ]

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard"
    }
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  // Early return MUST be after all hooks
  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Top Header */}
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
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden hover:bg-primary/10"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Link href="/" className="flex items-center gap-2">
              <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
                <GraduationCap className="h-8 w-8 text-primary shadow-sm" />
              </motion.div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                Found On Campus
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 hover:text-primary">
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                  )}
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
                    Alerts Center
                  </h3>
                  <Button
                    onClick={async () => {
                      try {
                        const token = localStorage.getItem("token")
                        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/mark-all-read`, {
                          method: 'PUT',
                          headers: { "Authorization": `Bearer ${token}` }
                        })
                        // Socket will handle the state update via notifications_marked_all_read event
                        toast.success("All notifications marked as read")
                      } catch (err) {
                        console.error("Mark all read error:", err)
                      }
                    }}
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 text-xs font-bold text-primary hover:bg-primary/10"
                  >
                    Mark Read
                  </Button>
                </div>
                <ScrollArea className="h-[350px]">
                  <div className="p-2 space-y-1">
                    {recentNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={async () => {
                          setNotificationOpen(false)
                          if (!notif.is_read) {
                            try {
                              const token = localStorage.getItem("token")
                              await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notifications/${notif.id}/read`, {
                                method: 'PUT',
                                headers: { "Authorization": `Bearer ${token}` }
                              })
                            } catch (err) {
                              console.error("Mark as read error:", err)
                            }
                          }
                          router.push("/dashboard/notifications")
                        }}
                        className={`p-3 rounded-xl cursor-pointer transition-all ${notif.is_read ? "bg-background" : "bg-primary/5"
                          } hover:bg-muted mb-1 flex items-start gap-3 border border-transparent hover:border-border overflow-hidden`}
                      >
                        <div className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${notif.type === 'deadline' ? 'bg-red-500/10 text-red-500' :
                          notif.type === 'system' ? 'bg-primary/10 text-primary' :
                            notif.type === 'advisor' ? 'bg-secondary/10 text-secondary' : 'bg-muted text-muted-foreground'
                          }`}>
                          {notif.type === 'deadline' ? <Clock className="h-4 w-4" /> :
                            notif.type === 'system' ? <Zap className="h-4 w-4" /> :
                              notif.type === 'advisor' ? <MessageSquare className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-sm leading-snug text-foreground break-words line-clamp-2">
                              {notif.title}
                            </p>
                            {!notif.is_read && (
                              <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 break-words line-clamp-3 leading-relaxed">
                            {notif.message.length > 45 ? notif.message.slice(0, 45) + "..." : notif.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1.5 font-bold">
                            {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    ))}
                    {recentNotifications.length === 0 && (
                      <div className="py-12 text-center">
                        <Bell className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">No recent alerts</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-2 border-t bg-muted/10">
                  <Button asChild variant="ghost" className="w-full text-sm font-bold text-primary hover:bg-primary/10" size="sm">
                    <Link href="/dashboard/notifications">View Notification Center</Link>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <Button onClick={() => { setUnreadAdvisorMessages(0); router.push("/dashboard/advisor-chat"); }} variant="ghost" size="icon" className="relative hover:bg-secondary/10 hover:text-secondary">
              <MessageSquare className="h-5 w-5" />
              {unreadAdvisorMessages > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-background animate-bounce">
                  {unreadAdvisorMessages}
                </span>
              )}
            </Button>

            <Link href="/dashboard/settings">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 hover:border-primary/40 transition-all cursor-pointer group">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-black uppercase tracking-tighter">Student</p>
                  <p className="text-[10px] text-muted-foreground/80 lowercase">Active Session</p>
                </div>
              </div>
            </Link>

            <Button variant="ghost" onClick={handleLogout} size="icon" className="lg:flex hidden hover:bg-red-500/10 hover:text-red-500 transition-colors">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Always visible, collapsed or expanded */}
        <motion.aside
          animate={{ width: sidebarOpen ? 280 : 80 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="hidden lg:block sticky top-16 h-[calc(100vh-4rem)] border-r border-border/50 bg-gradient-to-b from-background via-background to-muted/20 overflow-hidden shadow-sm"
        >
          <div className="h-full flex flex-col">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-secondary/5">
              <AnimatePresence mode="wait">
                {sidebarOpen ? (
                  <motion.div
                    key="expanded"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-3"
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 shadow-inner">
                      <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                        Found On Campus
                      </h3>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-50">Portal</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="collapsed"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex justify-center"
                  >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30">
                      <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto custom-sidebar py-2">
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
                              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${active
                                ? "bg-gradient-to-r from-primary/15 to-secondary/15 text-primary shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                                }`}
                              whileHover={{ x: sidebarOpen ? 4 : 0 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div
                                className={`relative p-1.5 rounded-lg shrink-0 transition-all ${active
                                  ? "bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 shadow-md"
                                  : "bg-muted/40 group-hover:bg-primary/5 group-hover:shadow-inner"
                                  }`}
                              >
                                <Icon className={`h-4 w-4 ${active ? "text-primary" : "group-hover:text-primary transition-colors"}`} />
                                {active && (
                                  <motion.div
                                    layoutId="activeIndicator"
                                    className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary border-2 border-background shadow-primary shadow-sm"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                  />
                                )}
                              </div>
                              <AnimatePresence>
                                {sidebarOpen && (
                                  <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: "auto" }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className={`font-black uppercase tracking-tighter text-xs whitespace-nowrap ${active ? "text-primary" : "opacity-70 group-hover:opacity-100 transition-opacity"
                                      }`}
                                  >
                                    {item.label}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                              {item.id === "advisor-chat" && unreadAdvisorMessages > 0 && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className={`absolute ${sidebarOpen ? 'right-4' : 'right-1 -top-1'} h-5 w-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-lg border-2 border-background z-20`}
                                >
                                  {unreadAdvisorMessages}
                                </motion.div>
                              )}
                              {item.id === "notifications" && unreadNotifications > 0 && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className={`absolute ${sidebarOpen ? 'right-4' : 'right-1 -top-1'} h-5 w-5 rounded-full bg-primary text-white text-[10px] font-black flex items-center justify-center shadow-lg border-2 border-background z-20`}
                                >
                                  {unreadNotifications}
                                </motion.div>
                              )}
                              {active && sidebarOpen && (
                                <motion.div
                                  layoutId="activeBar"
                                  className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary rounded-r-full shadow-lg shadow-primary/20"
                                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                              )}
                            </motion.div>
                          </Link>
                        </TooltipTrigger>
                        {!sidebarOpen && (
                          <TooltipContent side="right" className="ml-2 bg-popover text-popover-foreground border-2 shadow-xl font-black uppercase tracking-tighter text-xs px-3 py-1.5">
                            {item.label}
                          </TooltipContent>
                        )}
                      </Tooltip>
                    )
                  })}
                </TooltipProvider>
              </nav>

              {/* Calendar Widget in Sidebar - Only when expanded */}
              {pathname === "/dashboard/schedule" && sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-3 pb-3 mt-4"
                >
                  <Card className="border-2 border-primary/10 shadow-inner bg-accent/5 overflow-hidden">
                    <CardContent className="p-2">
                      <div className="flex items-center gap-2 mb-2 px-2 pt-1">
                        <CalendarIcon className="h-3 w-3 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Planning</span>
                      </div>
                      <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border-0 bg-transparent scale-90 -mt-2 -mb-2" />
                    </CardContent>
                  </Card>
                </motion.div>
              )}


            </div>

            {/* Sidebar Footer */}
            <div className="p-3 border-t border-border/50 bg-muted/10">
              <AnimatePresence mode="wait">
                {sidebarOpen ? (
                  <motion.div
                    key="expanded-footer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 p-2 rounded-xl bg-card border border-border/50 shadow-sm hover:border-primary/30 transition-all group"
                  >
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black uppercase tracking-tighter truncate">Student</p>
                      <p className="text-[10px] text-muted-foreground/60 truncate italic">Premium Plan</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="collapsed-footer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-center"
                  >
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 flex items-center justify-center hover:bg-primary/30 transition-all">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.aside>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-72 border-r border-border bg-background/95 backdrop-blur-xl overflow-y-auto shadow-2xl"
            >
              <nav className="p-4 pt-6 space-y-1 overflow-y-auto custom-sidebar">
                {menuItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)
                  return (
                    <Link key={item.id} href={item.href}>
                      <button
                        onClick={() => setSidebarOpen(false)}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left transition-all ${active
                          ? "bg-gradient-to-r from-primary/10 to-secondary/10 text-primary font-black uppercase tracking-tighter text-xs"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted font-bold text-xs uppercase tracking-tight"
                          }`}
                      >
                        <Icon className={`h-5 w-5 ${active ? "text-primary" : ""}`} />
                        <span className="flex-1">{item.label}</span>
                        {item.id === "advisor-chat" && unreadAdvisorMessages > 0 && (
                          <span className="h-5 w-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                            {unreadAdvisorMessages}
                          </span>
                        )}
                        {item.id === "notifications" && unreadNotifications > 0 && (
                          <span className="h-5 w-5 rounded-full bg-primary text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                            {unreadNotifications}
                          </span>
                        )}
                      </button>
                    </Link>
                  )
                })}
              </nav>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 transition-all duration-300 relative">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      <Dialog open={isLogoutModalOpen} onOpenChange={setIsLogoutModalOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-[2rem] border-4 border-red-500/10">
          <DialogHeader className="items-center text-center">
            <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <LogOut className="h-8 w-8 text-red-500" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight">Confirm Logout</DialogTitle>
            <DialogDescription className="font-medium text-muted-foreground pt-2">
              Are you sure you want to log out of your session? You will need to sign in again to access Found On Campus.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsLogoutModalOpen(false)} className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs border-2">
              Cancel
            </Button>
            <Button onClick={confirmLogout} className="flex-1 rounded-xl h-12 bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-red-500/20">
              Logout Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(var(--primary), 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(var(--primary), 0.2);
        }
      `}</style>
    </div >
  )
}
