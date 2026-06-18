"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { format, addDays } from "date-fns"
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Sparkles,
  Zap,
  ArrowRight,
  ChevronRight,
  MoreVertical,
  History,
  TrendingUp,
  Target,
  Search,
  Filter,
  Loader2,
  Info,
  FileUp,
  Brain,
  Timer,
  BookOpen,
  X,
  Plus,
  CalendarCheck,
  Trash2,
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

// Mock Data Types
type AssignmentStatus = "Not Started" | "In Progress" | "Completed"

interface Assignment {
  id: string
  title: string
  course: string
  due_date: string
  status: AssignmentStatus
  priority: "high" | "medium" | "low"
  ai_brief: string
  effort: string
  requirements: string[]
  scheduled_slot?: string
  pdf_url?: string
}

/** API / DB may return null, a stringified JSON array, or a non-array for `requirements`. */
function coerceRequirements(value: unknown): string[] {
  if (value == null) return []
  if (Array.isArray(value)) return value.map((x) => (typeof x === "string" ? x : String(x)))
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed.map((x: unknown) => String(x)) : []
    } catch {
      return []
    }
  }
  return []
}

export default function AssignmentsPage() {
  const [activeTab, setActiveTab] = useState("active")
  const [isUploading, setIsUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadStep, setUploadStep] = useState<"upload" | "analyze">("upload")
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [deadline, setDeadline] = useState(format(addDays(new Date(), 7), "yyyy-MM-dd"))
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showSearch, setShowSearch] = useState(false)

  useEffect(() => {
    fetchAssignments()
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (res.ok) setCourses(await res.json())
    } catch (err) { }
  }

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok && Array.isArray(data)) {
        setAssignments(
          data.map((row: Record<string, unknown>) => ({
            ...row,
            requirements: coerceRequirements(row.requirements),
          })) as Assignment[]
        )
      }
    } catch (err) {
      toast.error("Failed to load assignments")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleFileUpload = async () => {
    if (!selectedFile) return toast.error("Please select a file")

    setIsUploading(true)
    try {
      const token = localStorage.getItem("token")
      const formData = new FormData()
      formData.append("pdf", selectedFile)
      formData.append("deadline", deadline)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment/analyze`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })

      const data = await response.json()
      if (response.ok) {
        setAnalysisResult(data)
        setUploadStep("analyze")
      } else {
        toast.error(data.message || "Analysis failed")
      }
    } catch (err) {
      toast.error("Error connecting to server")
    } finally {
      setIsUploading(false)
    }
  }

  const confirmAssignment = async () => {
    if (!analysisResult) return

    setIsAnalyzing(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment/save-and-schedule`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...analysisResult,
          courseId: selectedCourseId,
          course: courses.find(c => c.id.toString() === selectedCourseId)?.name || analysisResult.course,
          dueDate: deadline,
          status: "Not Started"
        })
      })

      if (response.ok) {
        toast.success("Assignment mapped & scheduled in your calendar!", {
          description: `AI found ${analysisResult.suggestedSlots.length} free slots starting from ${format(new Date(analysisResult.suggestedSlots[0].date), "MMM dd")}.`,
          icon: <CalendarCheck className="h-5 w-5 text-emerald-500" />
        })
        fetchAssignments()
        setShowUploadModal(false)
        setUploadStep("upload")
        setAnalysisResult(null)
        setSelectedFile(null)
      } else {
        toast.error("Failed to schedule assignment")
      }
    } catch (err) {
      toast.error("Error connecting to server")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const updateStatus = async (id: string, status: AssignmentStatus) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment/${id}/status`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        setAssignments(assignments.map(a => a.id === id ? { ...a, status } : a))
        toast.success(`Status updated to ${status}`)
      }
    } catch (err) {
      toast.error("Failed to update status")
    }
  }

  const openDeleteDialog = (id: string | number, title: string) => {
    setPendingDelete({ id: String(id), title: title.trim() || "this assignment" })
    setDeleteDialogOpen(true)
  }

  const confirmDeleteAssignment = async () => {
    if (!pendingDelete) return
    setIsDeleting(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment/${pendingDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        setAssignments((prev) => prev.filter((a) => String(a.id) !== pendingDelete.id))
        toast.info("Assignment removed")
        setDeleteDialogOpen(false)
        setPendingDelete(null)
      } else {
        const data = await response.json().catch(() => ({}))
        toast.error((data as { message?: string }).message || "Failed to delete")
      }
    } catch {
      toast.error("Failed to delete")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        {/* Superior Header */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
          <div className="absolute top-0 right-0 w-[40%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                <FileUp className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                  Assignment Manager
                </h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                  Upload your assignments. AI will analyze goals and auto-schedule them into your free time slots.
                </p>
              </div>
            </div>

            <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 bg-primary text-white font-black text-sm rounded-2xl shadow-xl hover:scale-105 transition-all">
                  <Plus className="mr-2 h-5 w-5" />
                  Upload Assignment
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] rounded-[2.5rem] border-2 shadow-2xl p-0 overflow-hidden flex flex-col">
                <AnimatePresence mode="wait">
                  {uploadStep === "upload" ? (
                    <motion.div
                      key="upload"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex-1 flex flex-col min-h-0 overflow-hidden"
                    >
                      <div className="p-10 pb-6">
                        <DialogHeader>
                          <DialogTitle className="text-xl font-black">Analyze Documents</DialogTitle>
                          <DialogDescription className="text-lg text-muted-foreground">Upload the assignment brief for AI processing.</DialogDescription>
                        </DialogHeader>
                      </div>

                      <ScrollArea className="flex-1 px-10">
                        <div className="space-y-8 py-2">
                          <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row gap-4">
                              <div className="flex-1 space-y-2">
                                <Label className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Expected Deadline</Label>
                                <Input
                                  type="date"
                                  value={deadline}
                                  onChange={(e) => setDeadline(e.target.value)}
                                  className="h-16 w-full rounded-2xl bg-muted/20 border-2 font-bold px-6 focus:ring-4 focus:ring-primary/10 transition-all appearance-none outline-none"
                                />
                              </div>
                              <div className="flex-1 space-y-2">
                                <Label className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Select Course</Label>
                                <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                                  <SelectTrigger className="h-16 w-full rounded-2xl bg-muted/20 border-2 font-bold px-6 focus:ring-4 focus:ring-primary/10 transition-all">
                                    <SelectValue placeholder="Which Course?" />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-2xl border-2 shadow-2xl">
                                    {courses.map(c => (
                                      <SelectItem key={c.id} value={c.id.toString()} className="font-bold rounded-xl">{c.name}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div
                              onClick={() => document.getElementById("file-upload")?.click()}
                              className="border-4 border-dashed border-primary/20 rounded-[2rem] p-12 flex flex-col items-center justify-center gap-4 hover:bg-primary/5 hover:border-primary/40 transition-all cursor-pointer group"
                            >
                              <input
                                id="file-upload"
                                type="file"
                                accept=".pdf,.docx,.doc,image/*,text/plain,application/json"
                                className="hidden"
                                onChange={handleFileChange}
                              />
                              {isUploading ? (
                                <Loader2 className="h-16 w-16 text-primary animate-spin" />
                              ) : (
                                <>
                                  <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Upload className="h-10 w-10 text-primary" />
                                  </div>
                                  <p className="text-center font-bold text-muted-foreground">
                                    {selectedFile ? selectedFile.name : "Select Assignment File"}<br />
                                    <span className="text-xs opacity-50 font-medium tracking-widest uppercase">PDF, Word, Images, or Text</span>
                                  </p>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/30">
                            <Sparkles className="h-5 w-5 text-primary" />
                            <p className="text-xs font-medium italic opacity-60 uppercase tracking-tighter">AI will find the best time in your schedule to complete this task.</p>
                          </div>
                        </div>
                      </ScrollArea>

                      <div className="p-10 pt-6 border-t bg-card/80 backdrop-blur-md">
                        <Button
                          onClick={handleFileUpload}
                          disabled={!selectedFile || isUploading}
                          className="w-full h-16 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl"
                        >
                          {isUploading ? "Analyzing..." : "Analyze with AI"}
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="analyze"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex-1 flex flex-col min-h-0 overflow-hidden"
                    >
                      <div className="p-10 pb-6">
                        <DialogHeader>
                          <DialogTitle className="text-xl font-black flex items-center gap-3">
                            {isAnalyzing ? <Loader2 className="h-8 w-8 text-primary animate-spin" /> : <Brain className="h-8 w-8 text-primary" />}
                            AI Strategy Generated
                          </DialogTitle>
                          <DialogDescription className="text-lg">Mapping requirements to your personal flow.</DialogDescription>
                        </DialogHeader>
                      </div>

                      <ScrollArea className="flex-1 px-10 overflow-hidden">
                        <div className="space-y-6 pb-10">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-5 rounded-2xl bg-muted/40 border-2">
                              <p className="text-[10px] font-black uppercase opacity-40 mb-1 tracking-widest">Extracted effort</p>
                              <p className="text-2xl font-black text-primary">{analysisResult?.effort}</p>
                            </div>
                            <div className="p-5 rounded-2xl bg-primary/10 border-2 border-primary/20">
                              <p className="text-[10px] font-black uppercase text-primary mb-1 tracking-widest">AI Scheduling Plan</p>
                              <p className="text-lg font-black">{analysisResult?.suggestedSlots.length} Study Slots</p>
                            </div>
                          </div>

                          <div className="space-y-6 max-h-64 overflow-y-auto">
                            <div className="space-y-3">
                              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Proposed Slots</p>
                              <div className="grid grid-cols-1 gap-3">
                                {analysisResult?.suggestedSlots.map((slot: any, i: number) => (
                                  <div key={i} className="flex items-center gap-4 bg-muted/20 p-4 rounded-xl border border-dashed border-primary/20">
                                    <Calendar className="h-5 w-5 text-primary" />
                                    <div>
                                      <p className="text-sm font-black">{format(new Date(slot.date), "MMM dd, yyyy")}</p>
                                      <p className="text-xs font-bold opacity-60 uppercase">{slot.startTime} - {slot.endTime}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">AI Overview</p>
                              <p className="text-sm font-medium italic leading-relaxed opacity-80 bg-muted/20 p-4 rounded-2xl">
                                {analysisResult?.aiBrief}
                              </p>
                            </div>

                            <div className="space-y-3">
                              <p className="text-xs font-black uppercase tracking-widest opacity-40">Core Objectives</p>
                              <div className="space-y-2">
                                {(analysisResult?.requirements ?? []).map((req: string, i: number) => (
                                  <div key={i} className="flex items-center gap-3 text-sm font-bold bg-muted/20 p-3 rounded-xl">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                                    <span className="leading-tight">{req}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </ScrollArea>

                      <div className="p-10 pt-6 border-t bg-card/80 backdrop-blur-md">
                        <DialogFooter className="gap-3">
                          <Button variant="outline" onClick={() => setUploadStep("upload")} className="h-14 flex-1 rounded-2xl font-black uppercase text-xs tracking-widest border-2">Back</Button>
                          <Button onClick={confirmAssignment} disabled={isAnalyzing} className="h-14 flex-1 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest shadow-xl">
                            {isAnalyzing ? "Scheduling..." : "Confirm & Schedule"}
                          </Button>
                        </DialogFooter>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="active" onValueChange={setActiveTab} className="space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
            <TabsList className="bg-muted/40 p-1.5 rounded-2xl border backdrop-blur-md">
              <TabsTrigger value="active" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                Active Board
              </TabsTrigger>
              <TabsTrigger value="timeline" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                Deadline Tracker
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                Completed
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2 bg-background/40 p-1.5 rounded-2xl border transition-all duration-300">
              <div className={`flex items-center overflow-hidden transition-all duration-300 ${showSearch ? 'w-48 sm:w-64 px-2' : 'w-0'}`}>
                <Input
                  placeholder="Search assignments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 border-none bg-transparent focus-visible:ring-0 text-xs font-bold"
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className={`h-10 w-10 rounded-xl transition-colors ${showSearch ? 'bg-primary/10 text-primary' : ''}`}
                onClick={() => setShowSearch(!showSearch)}
              >
                <Search className="h-4 w-4" />
              </Button>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 w-10 p-0 border-none bg-transparent hover:bg-muted flex items-center justify-center rounded-xl">
                  <div className="flex items-center justify-center h-full w-full">
                    <Filter className="h-4 w-4" />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="active" className="space-y-8">
            <div className="grid grid-cols-1 gap-8">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 font-bold opacity-40 uppercase tracking-widest">Syncing Assignments...</p>
                </div>
              ) : assignments.filter(a => {
                const isPassed = new Date(a.due_date) < new Date();
                const matchesTab = a.status !== "Completed" && !isPassed;
                const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  a.course.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesFilter = statusFilter === "all" || a.priority === statusFilter;

                return matchesTab && matchesSearch && matchesFilter;
              }).map((assignment, idx) => (
                <motion.div
                  key={assignment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="group relative border-2 transition-all duration-300 rounded-[3rem] overflow-hidden hover:shadow-2xl bg-card/60 backdrop-blur-sm">
                    <div className="flex flex-col lg:flex-row items-stretch">
                      {/* Left Info Panel */}
                      <div className="w-full lg:w-[350px] p-10 border-b lg:border-b-0 lg:border-r bg-muted/20 space-y-8">
                        <div className="flex items-center justify-between">
                          <Badge className={`${assignment.priority === 'high' ? 'bg-rose-500' : 'bg-primary'} text-white border-none font-black text-[10px] uppercase tracking-widest px-3 py-1`}>
                            {assignment.priority}
                          </Badge>
                          <Select
                            value={assignment.status}
                            onValueChange={(v: any) => updateStatus(assignment.id, v)}
                          >
                            <SelectTrigger className="h-8 border-none bg-transparent font-black text-[10px] uppercase tracking-widest p-0">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Not Started">Not Started</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em]">Efficiency Data</p>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-background/50 border shadow-sm">
                              <Timer className="h-4 w-4 text-primary mb-2" />
                              <p className="text-xs font-black">{assignment.effort}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-background/50 border shadow-sm">
                              <Target className="h-4 w-4 text-secondary mb-2" />
                              <p className="text-xs font-black">{(assignment.requirements ?? []).length} Tasks</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em]">Core Goals</p>
                          <div className="space-y-3">
                            {(assignment.requirements ?? []).map((req, i) => (
                              <div key={i} className="flex items-center gap-3 text-sm font-bold">
                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                <span className="opacity-70">{req}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Main Content */}
                      <div className="flex-1 p-10 flex flex-col justify-between space-y-8">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-black text-primary uppercase tracking-widest">{assignment.course}</p>
                            <div className="flex gap-2">

                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 rounded-xl text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                                onClick={() => openDeleteDialog(assignment.id, assignment.title)}
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </div>
                          </div>
                          <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors">{assignment.title}</h3>
                        </div>

                        <div className="p-6 rounded-[2rem] bg-gradient-to-br from-primary/10 to-transparent border-2 border-primary/10 relative overflow-hidden group/brief">
                          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/brief:opacity-30 transition-opacity">
                            <Sparkles className="h-12 w-12" />
                          </div>
                          <div className="relative z-10">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">AI Extraction Brief</p>
                            <p className="text-base font-medium leading-relaxed italic opacity-80">"{assignment.ai_brief}"</p>
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                            <div className="flex items-center gap-3 px-4 py-2 bg-rose-500/10 rounded-xl border border-rose-500/20">
                              <Calendar className="h-5 w-5 text-rose-500" />
                              <span className="text-sm font-black text-rose-600">{format(new Date(assignment.due_date), "MMM dd, yyyy")}</span>
                            </div>

                            {assignment.scheduled_slot && (
                              <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 max-w-md">
                                <CalendarCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                                <div className="flex flex-col overflow-hidden">
                                  <span className="text-[9px] font-black uppercase opacity-40">Auto-Scheduled Plan</span>
                                  <span className="text-xs font-black text-emerald-600 truncate" title={assignment.scheduled_slot}>
                                    {assignment.scheduled_slot}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-3 w-full md:w-auto">
                            <Button
                              onClick={() => window.location.href = '/dashboard/schedule'}
                              className="h-14 px-10 bg-primary text-white font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl flex-1 md:flex-none"
                            >
                              View in Schedule
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="space-y-10">
            <div className="relative py-10 px-4">
              <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-secondary to-accent opacity-20 hidden md:block" />

              <div className="space-y-20">
                {assignments.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className={`relative flex flex-col md:flex-row items-center gap-10 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
                  >
                    <div className="hidden md:flex absolute left-1/2 -ml-3 h-6 w-6 rounded-full bg-primary border-4 border-background shadow-xl z-20" />
                    <div className="w-full md:w-[45%]">
                      <Card className={`rounded-[2rem] border-2 transition-all p-8 bg-card/60 backdrop-blur-xl group hover:shadow-xl ${a.status === 'Completed' ? 'border-emerald-500/20' : 'hover:border-primary/40'}`}>
                        <div className="flex items-center justify-between mb-4">
                          <Badge className="bg-primary/10 text-primary border-none text-[10px] font-black px-3 py-1">{format(new Date(a.due_date), "MMM dd")}</Badge>
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${a.status === 'Completed' ? 'bg-emerald-500' : 'bg-muted'}`}>
                            {a.status === 'Completed' ? <CheckCircle2 className="h-6 w-6 text-white" /> : <Clock className="h-6 w-6 opacity-30" />}
                          </div>
                        </div>
                        <h4 className="text-xl font-black group-hover:text-primary transition-colors">{a.title}</h4>
                        <p className="text-sm font-bold text-muted-foreground mt-1">{a.course}</p>

                        {a.scheduled_slot && a.status !== 'Completed' && (
                          <div className="mt-4 p-4 bg-emerald-500/5 rounded-2xl border border-dashed border-emerald-500/30 flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Zap className="h-4 w-4 text-emerald-500" />
                              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">AI Multi-Slot Plan</span>
                            </div>
                            <div className="text-[11px] font-bold text-emerald-600/80 leading-relaxed italic">
                              {a.scheduled_slot.split('; ').map((slot, i) => (
                                <div key={i} className="flex items-center gap-2">
                                  <div className="h-1 w-1 rounded-full bg-emerald-500" />
                                  {slot}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </Card>
                    </div>
                    <div className="hidden md:block w-full md:w-[45%]" />
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="border-2 rounded-[3rem] overflow-hidden bg-card/40">
              <ScrollArea className="h-[650px]">
                <div className="p-10 space-y-6">
                  {assignments.filter(a => {
                    const isPassed = new Date(a.due_date) < new Date() && a.status !== "Completed";
                    const matchesTab = a.status === "Completed" || isPassed;
                    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      a.course.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesFilter = statusFilter === "all" || a.priority === statusFilter;

                    return matchesTab && matchesSearch && matchesFilter;
                  }).map((a) => (
                    <div key={a.id} className={`flex flex-col md:flex-row items-center justify-between p-8 rounded-[2.5rem] bg-muted/20 border-2 border-transparent transition-all group ${new Date(a.due_date) < new Date() && a.status !== "Completed" ? 'hover:border-rose-500/20 hover:bg-rose-500/[0.04]' : 'hover:border-emerald-500/20 hover:bg-emerald-500/[0.04]'}`}>
                      <div className="flex items-center gap-8">
                        <div className={`h-20 w-20 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm ${new Date(a.due_date) < new Date() && a.status !== "Completed" ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                          {a.status === 'Completed' ? <CheckCircle2 className="h-10 w-10" /> : <AlertCircle className="h-10 w-10" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <p className={`text-[10px] font-black uppercase tracking-widest ${new Date(a.due_date) < new Date() && a.status !== "Completed" ? 'text-rose-600' : 'text-emerald-600'}`}>
                              {a.status === 'Completed' ? 'Marked Done' : 'Deadline Passed'}
                            </p>
                            <span className="h-1 w-1 rounded-full bg-muted-foreground opacity-30" />
                            <p className="text-sm font-bold text-muted-foreground">{a.course}</p>
                          </div>
                          <h4 className="text-xl font-black tracking-tight">{a.title}</h4>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-black uppercase">Study Log: {a.effort}</Badge>
                            <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">Grade projection: A+</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-8 md:mt-0">
                        <Button
                          variant="ghost"
                          className="font-black text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                          onClick={() => openDeleteDialog(a.id, a.title)}
                        >
                          Archive & Delete
                        </Button>
                        <Button variant="secondary" size="icon" className="h-12 w-12 rounded-2xl"><MoreVertical className="h-5 w-5" /></Button>
                      </div>
                    </div>
                  ))}
                  {assignments.filter(a => a.status === "Completed").length === 0 && (
                    <div className="text-center py-20 opacity-30">
                      <History className="h-16 w-16 mx-auto mb-4" />
                      <p className="text-xl font-black">No completed projects yet.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Global Aesthetic Styles */}
        <div className="flex items-center justify-center gap-4 py-10 opacity-40">
          <AlertCircle className="h-4 w-4 text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em]">AI Slot Mapping: High Confidence (98%) • Last Sync: Minimal Latency</p>
        </div>
      </motion.div>

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (isDeleting && !open) return
          setDeleteDialogOpen(open)
          if (!open) setPendingDelete(null)
        }}
      >
        <AlertDialogContent className="rounded-[2rem] border-2 sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black tracking-tight">Delete assignment?</AlertDialogTitle>
            <AlertDialogDescription className="text-base leading-relaxed">
              {pendingDelete ? (
                <>
                  <span className="font-semibold text-foreground">&ldquo;{pendingDelete.title}&rdquo;</span> will be
                  permanently removed. This cannot be undone.
                </>
              ) : (
                "This assignment will be permanently removed."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel disabled={isDeleting} className="rounded-xl font-bold">
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              className="rounded-xl font-bold"
              disabled={isDeleting || !pendingDelete}
              onClick={() => void confirmDeleteAssignment()}
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
