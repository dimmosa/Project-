"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addDays, setHours, setMinutes, parse } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  ExternalLink,
  Settings2,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Sparkles,
  Zap,
  Info,
  CalendarDays,
  CalendarRange,
  LayoutGrid,
  Loader2,
  Lock,
  Download,
  MapPin,
  Trash2,
  Edit2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

// Mock Event Types
type EventType = "lecture" | "assignment" | "study" | "free" | "meeting"

interface CalendarEvent {
  id: string
  title: string
  type: EventType
  start: Date
  end: Date
  location?: string
  course?: string
  description?: string
  priority?: "high" | "medium" | "low"
  isAdvisorMeeting?: boolean
}

const EVENT_COLORS: Record<EventType, string> = {
  lecture: "bg-blue-500 border-blue-600/20 text-blue-500",
  assignment: "bg-orange-500 border-orange-600/20 text-orange-500",
  study: "bg-purple-500 border-purple-600/20 text-purple-500",
  free: "bg-emerald-500 border-emerald-600/20 text-emerald-500",
  meeting: "bg-teal-500 border-teal-600/20 text-teal-600",
}

const EVENT_BG: Record<EventType, string> = {
  lecture: "bg-blue-500/10",
  assignment: "bg-orange-500/10",
  study: "bg-purple-500/10",
  free: "bg-emerald-500/10",
  meeting: "bg-teal-500/10",
}

export default function SchedulePage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<"day" | "week" | "month">("week")
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    type: "lecture" as EventType,
    date: format(new Date(), "yyyy-MM-dd"),
    startTime: "09:00",
    endTime: "10:00",
    location: "",
    course: "",
    description: "",
    priority: "medium" as "high" | "medium" | "low",
    recurring: false,
    repeatUntil: format(addMonths(new Date(), 3), "yyyy-MM-dd")
  })

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-schedule`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setEvents(data.map((item: any) => {
          const isAdvisorMeeting = item.source === "advisor_meeting" || String(item.id).startsWith("meeting-")
          const rawType = (isAdvisorMeeting ? "meeting" : item.type) as EventType
          const safeType: EventType = ["lecture", "assignment", "study", "free", "meeting"].includes(rawType) ? rawType : "lecture"
          const startStr = String(item.start_time || "").slice(0, 8)
          const endStr = String(item.end_time || "").slice(0, 8)
          return {
            id: String(item.id),
            title: item.title,
            type: safeType,
            start: parse(`${format(new Date(item.date), "yyyy-MM-dd")} ${startStr.length === 5 ? `${startStr}:00` : startStr}`, "yyyy-MM-dd HH:mm:ss", new Date()),
            end: parse(`${format(new Date(item.date), "yyyy-MM-dd")} ${endStr.length === 5 ? `${endStr}:00` : endStr}`, "yyyy-MM-dd HH:mm:ss", new Date()),
            location: item.location,
            course: item.course,
            description: item.description,
            priority: item.priority,
            isAdvisorMeeting,
          }
        }))
      }
    } catch (err) {
      toast.error("Failed to load schedule")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const url = isEditMode && selectedEvent 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/student-schedule/${selectedEvent.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/student-schedule`
      
      const response = await fetch(url, {
        method: isEditMode ? "PUT" : "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        toast.success(isEditMode ? "Schedule Updated" : "Activity Added")
        fetchSchedule()
        setShowAddEvent(false)
        resetForm()
      } else {
        toast.error("Failed to save activity")
      }
    } catch (err) {
      toast.error("Error connecting to server")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteEvent = async (id: string) => {
    if (String(id).startsWith("meeting-")) {
      toast.message("Advisor meeting", {
        description: "This event is tied to advisor chat. It disappears if the meeting is declined or rescheduled there.",
      })
      return
    }
    if (!confirm("Remove this activity from your schedule?")) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-schedule/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (response.ok) {
        toast.info("Activity removed")
        setEvents(events.filter(e => e.id !== id))
        setSelectedEvent(null)
      }
    } catch (err) {
      toast.error("Error connecting to server")
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      type: "lecture",
      date: format(new Date(), "yyyy-MM-dd"),
      startTime: "09:00",
      endTime: "10:00",
      location: "",
      course: "",
      description: "",
      priority: "medium",
      recurring: false,
      repeatUntil: format(addMonths(new Date(), 3), "yyyy-MM-dd")
    })
    setIsEditMode(false)
  }

  const openEditDialog = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setFormData({
      title: event.title,
      type: event.type,
      date: format(event.start, "yyyy-MM-dd"),
      startTime: format(event.start, "HH:mm"),
      endTime: format(event.end, "HH:mm"),
      location: event.location || "",
      course: event.course || "",
      description: event.description || "",
      priority: event.priority || "medium",
      recurring: false,
      repeatUntil: format(addMonths(new Date(), 3), "yyyy-MM-dd")
    })
    setIsEditMode(true)
    setShowAddEvent(true)
  }

  const handleNext = () => {
    if (view === "month") {
      setCurrentDate(addMonths(currentDate, 1))
    } else {
      setCurrentDate(addDays(currentDate, 7))
    }
  }

  const handlePrev = () => {
    if (view === "month") {
      setCurrentDate(subMonths(currentDate, 1))
    } else {
      setCurrentDate(addDays(currentDate, -7))
    }
  }

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)
    const days = eachDayOfInterval({ start: startDate, end: endDate })

    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    const getIntensityColor = (day: Date) => {
      const count = events.filter(e => isSameDay(e.start, day)).length
      if (count === 0) return ""
      if (count === 1) return "bg-primary/5"
      if (count === 2) return "bg-primary/10"
      if (count === 3) return "bg-primary/20"
      return "bg-primary/30" // High intensity
    }

    return (
      <div className="bg-card/50 backdrop-blur-xl border-2 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="grid grid-cols-7 border-b bg-muted/30">
          {weekDays.map(day => (
            <div key={day} className="p-6 text-center text-xs font-black uppercase tracking-[0.2em] opacity-40">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, i) => (
            <div
              key={day.toString()}
              className={`min-h-[140px] p-4 border-r border-b last:border-r-0 relative transition-colors hover:bg-muted/10 cursor-pointer ${!isSameMonth(day, monthStart) ? "bg-muted/5 opacity-30" : ""
                } ${isSameDay(day, new Date()) ? "ring-2 ring-primary ring-inset z-10" : getIntensityColor(day)}`}
            >
              <span className={`text-sm font-bold ${isSameDay(day, new Date()) ? "text-primary bg-primary/10 h-8 w-8 rounded-full flex items-center justify-center -ml-1 -mt-1 shadow-sm" : "text-muted-foreground"}`}>
                {format(day, "d")}
              </span>
              <div className="mt-4 space-y-1.5">
                {events.filter(e => isSameDay(e.start, day)).map(e => (
                  <div
                    key={e.id}
                    onClick={() => setSelectedEvent(e)}
                    className={`p-1.5 px-3 rounded-xl text-[9px] font-black uppercase tracking-tighter border-l-4 truncate shadow-sm hover:scale-105 transition-transform ${EVENT_COLORS[e.type]} ${EVENT_BG[e.type]}`}
                  >
                    {e.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderWeekView = () => {
    const startDate = startOfWeek(currentDate)
    const days = [...Array(7)].map((_, i) => addDays(startDate, i))
    const hours = [...Array(24)].map((_, i) => i) // 0 to 23 (24h)

    return (
      <div className="bg-card/50 backdrop-blur-xl border-2 rounded-[3rem] overflow-hidden shadow-2xl overflow-x-auto">
        <div className="min-w-[1200px]">
          <div className="grid grid-cols-[100px_repeat(7,1fr)] border-b bg-muted/30">
            <div className="p-8 border-r flex items-center justify-center">
              <Clock className="h-6 w-6 opacity-20" />
            </div>
            {days.map(day => (
              <div key={day.toString()} className={`p-8 text-center border-r last:border-r-0 ${isSameDay(day, new Date()) ? "bg-primary/5" : ""}`}>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-2">{format(day, "EEEE")}</p>
                <p className={`text-3xl font-black ${isSameDay(day, new Date()) ? "text-primary" : ""}`}>{format(day, "dd")}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[100px_repeat(7,1fr)] h-[1000px] overflow-y-auto custom-scrollbar">
            <div className="border-r bg-muted/10">
              {hours.map(h => (
                <div key={h} className="h-24 border-b flex items-start justify-center pt-4 text-[10px] font-black opacity-30">
                  {h.toString().padStart(2, '0')}:00
                </div>
              ))}
            </div>
            {days.map(day => (
              <div key={day.toString()} className={`relative border-r last:border-r-0 h-full ${isSameDay(day, new Date()) ? "bg-primary/[0.03]" : ""}`}>
                {hours.map(h => (
                  <div key={h} className="h-24 border-b last:border-b-0 border-dashed opacity-30" />
                ))}

              

                {events.filter(e => isSameDay(e.start, day)).map(e => {
                  const startHour = e.start.getHours()
                  const startMinute = e.start.getMinutes()
                  const duration = (e.end.getTime() - e.start.getTime()) / (1000 * 60 * 60)
                  const top = (startHour + (startMinute / 60)) * 96
                  const height = duration * 96

                  return (
                    <motion.div
                      key={e.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={() => setSelectedEvent(e)}
                      className={`absolute left-2 right-2 p-4 rounded-[1.5rem] border-l-[6px] shadow-xl z-20 cursor-pointer overflow-hidden group hover:scale-[1.02] transition-transform ${EVENT_COLORS[e.type]} ${EVENT_BG[e.type]}`}
                      style={{ top: `${top}px`, height: `${height}px` }}
                    >
                      <div className="flex flex-col h-full">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            {e.course && <p className="text-[9px] font-black uppercase opacity-60 tracking-widest">{e.course}</p>}
                            <p className="text-sm font-black uppercase tracking-tight line-clamp-2 leading-tight">{e.title}</p>
                          </div>
                          <Badge variant="outline" className={`h-6 border-none bg-white/40 backdrop-blur rounded-xl text-[9px] font-black uppercase tracking-widest`}>
                            {e.type}
                          </Badge>
                        </div>
                        <div className="mt-auto flex items-center gap-4">
                          <div className="flex items-center gap-1.5 opacity-60">
                            <Clock className="h-3 w-3" />
                            <span className="text-[10px] font-black">{format(e.start, "HH:mm")} - {format(e.end, "HH:mm")}</span>
                          </div>
                          {e.location && (
                            <div className="flex items-center gap-1.5 opacity-60">
                              <MapPin className="h-3 w-3" />
                              <span className="text-[10px] font-black truncate">{e.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-sm font-black uppercase tracking-widest opacity-40">Syncing Schedule...</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-10"
        >
        {/* Superior Header */}
        <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/15 p-10 lg:p-14 border-2 border-primary/20 shadow-2xl">
          <div className="absolute top-0 right-0 w-[50%] h-full bg-gradient-to-l from-primary/10 to-transparent blur-[120px] pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
            <div className="flex items-center gap-10">
              <div className="p-6 rounded-[2.5rem] bg-white/20 backdrop-blur-3xl border border-white/40 shadow-2xl">
                <CalendarDays className="h-14 w-14 text-primary" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-5">
                  <h1 className="text-4xl lg:text-5xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                    {format(currentDate, "MMMM")}
                  </h1>
                  <span className="text-2xl lg:text-3xl font-black opacity-10">{format(currentDate, "yyyy")}</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 bg-muted/40 rounded-[1.5rem] w-fit border border-white/10 backdrop-blur-md">
                  <Button variant="ghost" size="icon" onClick={handlePrev} className="h-12 w-12 rounded-xl hover:bg-background/80">
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button variant="ghost" className="px-8 font-black uppercase tracking-[0.2em] text-[10px] rounded-xl hover:bg-background/80" onClick={() => setCurrentDate(new Date())}>
                    Today
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleNext} className="h-12 w-12 rounded-xl hover:bg-background/80">
                    <ChevronRight className="h-6 w-6" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <Tabs value={view} onValueChange={(v: any) => setView(v)} className="bg-muted/30 p-1.5 rounded-[1.5rem] border border-white/10 backdrop-blur-md">
                <TabsList className="bg-transparent h-14 gap-2">
                  {["day", "week", "month"].map(v => (
                    <TabsTrigger key={v} value={v} className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white h-full px-8 transition-all font-black uppercase text-[10px] tracking-widest shadow-none border-none">
                      {v}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <Dialog open={showAddEvent} onOpenChange={(open) => { if(!open) resetForm(); setShowAddEvent(open); }}>
                <DialogTrigger asChild>
                  <Button className="h-16 px-12 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-[0.2em] text-[11px] shadow-2xl hover:scale-105 transition-all">
                    <Plus className="mr-3 h-6 w-6" />
                    New Activity
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px] max-h-[85vh] rounded-[3rem] border-2 shadow-2xl p-0 overflow-hidden flex flex-col">
                  <form onSubmit={handleAddEvent} className="flex flex-col h-full overflow-hidden">
                    <div className="p-6 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 border-b relative shrink-0">
                      <DialogTitle className="text-2xl font-black tracking-tight">{isEditMode ? "Edit Activity" : "Schedule Input"}</DialogTitle>
                      <DialogDescription className="text-sm opacity-60 mt-1">Add your weekly lectures or custom study blocks.</DialogDescription>
                      <Zap className="absolute top-6 right-6 h-6 w-6 text-primary opacity-20" />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
                        <div className="space-y-2">
                          <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Activity Title</Label>
                          <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Data Structures Lecture" className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Category</Label>
                            <Select value={formData.type} onValueChange={(v: EventType) => setFormData({ ...formData, type: v })}>
                              <SelectTrigger className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6">
                                <SelectValue placeholder="Type" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="lecture">Lecture (Weekly)</SelectItem>
                                <SelectItem value="study">Study Block</SelectItem>
                                <SelectItem value="assignment">Assignment Work</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Location / Link</Label>
                            <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Room 304" className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Description</Label>
                          <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Brief details about this activity" className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Date</Label>
                            <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" required />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Priority</Label>
                            <Select value={formData.priority} onValueChange={(v: any) => setFormData({ ...formData, priority: v })}>
                              <SelectTrigger className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6">
                                <SelectValue placeholder="Priority" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {!isEditMode && (
                          <div className="p-4 rounded-2xl bg-muted/40 border-2 border-primary/10 space-y-4">
                            <div className="flex items-center justify-between">
                              <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-70">Repeat Weekly</Label>
                              <div className="flex items-center gap-2">
                                <input 
                                  type="checkbox" 
                                  className="w-5 h-5 accent-primary cursor-pointer"
                                  checked={formData.recurring}
                                  onChange={(e) => setFormData({ ...formData, recurring: e.target.checked })}
                                />
                              </div>
                            </div>
                            
                            {formData.recurring && (
                              <div className="space-y-2 pt-2 border-t border-primary/5">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">End of Semester (Repeat Until)</Label>
                                <Input type="date" value={formData.repeatUntil} onChange={(e) => setFormData({ ...formData, repeatUntil: e.target.value })} className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" required={formData.recurring} />
                              </div>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Start Time (24h)</Label>
                            <Input type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" required />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">End Time (24h)</Label>
                            <Input type="time" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className="rounded-2xl h-12 bg-muted/20 border-2 font-bold px-6" required />
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-primary/5 border-2 border-dashed border-primary/20 flex items-start gap-4 mt-2">
                          <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                          <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase">AI will re-calculate free slots for assignments based on this activity.</p>
                        </div>
                    </div>

                    <div className="p-6 border-t bg-card/50 shrink-0">
                      <Button type="submit" disabled={isSubmitting} className="w-full h-14 rounded-[1.5rem] bg-foreground text-background font-black text-xl uppercase tracking-widest shadow-xl">
                        {isSubmitting ? "Processing..." : (isEditMode ? "Update Plan" : "Integrate to Plan")}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-8 px-6">
          <div className="flex flex-wrap items-center gap-10">
            {[
              { label: "Lectures", color: "bg-blue-500" },
              { label: "Assignments", color: "bg-orange-500" },
              { label: "Study Flow", color: "bg-purple-500" },
              { label: "AI Mapped", color: "bg-primary border-2 border-dashed border-primary/40 bg-transparent" },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-4">
                <div className={`h-5 w-5 rounded-full ${item.color} shadow-lg`} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 py-3 px-6 rounded-2xl bg-primary/5 border-2 border-primary/20 border-dashed">
            <Zap className="h-5 w-5 text-primary animate-pulse" />
            <p className="text-[11px] font-black uppercase tracking-widest text-primary">Efficiency Optimization: Active (24/7)</p>
          </div>
        </div>

        {/* Calendar View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={view + currentDate.toString()}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            {view === "month" ? renderMonthView() : renderWeekView()}
          </motion.div>
        </AnimatePresence>

        {/* Event Detail Dialog */}
        <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
          {selectedEvent && (
            <DialogContent className="sm:max-w-[500px] max-h-[95vh] rounded-[3rem] border-2 shadow-2xl p-0 overflow-hidden flex flex-col">
              <div className={`p-8 border-b relative shrink-0 ${EVENT_BG[selectedEvent.type]}`}>
                <Badge className={`${EVENT_COLORS[selectedEvent.type]} text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-1.5 mb-2`}>
                  {selectedEvent.type}
                </Badge>
                <DialogTitle className="text-2xl lg:text-3xl font-black tracking-tight leading-tight">{selectedEvent.title}</DialogTitle>
                {selectedEvent.course && <p className="text-base font-bold text-primary mt-0.5">{selectedEvent.course}</p>}
              </div>
              <div className="p-8 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em]">Time Dimension</p>
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <p className="text-lg font-black">{format(selectedEvent.start, "HH:mm")} - {format(selectedEvent.end, "HH:mm")}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em]">Location</p>
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-rose-500" />
                      <p className="text-lg font-black">{selectedEvent.location || "Online Sync"}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em]">Activity Details</p>
                  <p className="text-base font-medium leading-relaxed opacity-70 italic">"{selectedEvent.description || "No specific details provided for this block."}"</p>
                </div>

                <div className="p-5 rounded-2xl bg-muted/40 border flex items-center gap-4">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Priority status: {selectedEvent.priority || "Standard"}</p>
                </div>
              </div>
              <DialogFooter className="p-8 pt-0 shrink-0">
                {selectedEvent.isAdvisorMeeting ? (
                  <div className="w-full flex flex-col gap-2 p-4 bg-teal-500/10 rounded-2xl border-2 border-teal-500/20">
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4 text-teal-600 shrink-0" />
                      <span className="text-[11px] font-bold text-left leading-snug">
                        Confirmed in advisor chat. Pending or declined requests never appear on your calendar.
                      </span>
                    </div>
                  </div>
                ) : selectedEvent.end < new Date() ? (
                  <div className="w-full flex items-center justify-center gap-2 p-4 bg-muted/30 rounded-2xl border-2 border-dashed">
                    <Lock className="h-4 w-4 opacity-40" />
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40 text-center">Historical data is locked for editing</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <Button onClick={() => openEditDialog(selectedEvent)} variant="outline" className="h-12 rounded-2xl font-black uppercase text-xs tracking-widest border-2">
                      <Edit2 className="h-4 w-4 mr-2" /> Edit Block
                    </Button>
                    <Button onClick={() => handleDeleteEvent(selectedEvent.id)} variant="destructive" className="h-12 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl">
                      <Trash2 className="h-4 w-4 mr-2" /> Remove
                    </Button>
                  </div>
                )}
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>
      </motion.div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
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
    </div>
  )
}
