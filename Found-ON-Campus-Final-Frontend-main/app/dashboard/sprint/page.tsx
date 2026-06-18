"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { 
  Zap, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Brain, 
  Target, 
  BookOpen, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Coffee,
  Sparkles,
  ArrowRight
} from "lucide-react"

interface Assignment {
  id: number
  title: string
  course: string
  due_date: string
  status: string
}

interface CourseMaterial {
  id: number
  title: string
  course_id: number
  type: string
}

export default function StudySprintPage() {
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [sessionType, setSessionType] = useState<"study" | "break">("study")
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [materials, setMaterials] = useState<CourseMaterial[]>([])
  const [selectedFocus, setSelectedFocus] = useState<Assignment | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleSessionEnd()
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isActive, timeLeft])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token")
      const [assRes, matRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment`, { headers: { "Authorization": `Bearer ${token}` } }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, { headers: { "Authorization": `Bearer ${token}` } }) // Simplified for demo
      ])

      if (assRes.ok) setAssignments(await assRes.json())
    } catch (err) {
      toast.error("Failed to load study context")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSessionEnd = () => {
    setIsActive(false)
    const nextType = sessionType === "study" ? "break" : "study"
    setSessionType(nextType)
    setTimeLeft(nextType === "study" ? 25 * 60 : 5 * 60)
    toast.success(sessionType === "study" ? "Study session complete! Time for a break." : "Break over! Ready to focus?")
    
    // Play notification sound
    const audio = new Audio("/notification.mp3")
    audio.play().catch(() => {})
  }

  const toggleTimer = () => setIsActive(!isActive)
  
  const resetTimer = () => {
    setIsActive(false)
    setTimeLeft(sessionType === "study" ? 25 * 60 : 5 * 60)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = ((sessionType === "study" ? 25 * 60 : 5 * 60) - timeLeft) / (sessionType === "study" ? 25 * 60 : 5 * 60) * 100

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Zap className="h-8 w-8" />
            </div>
            AI Study Sprint
          </h1>
          <p className="text-muted-foreground font-bold mt-2 ml-14">
            Connect your assignments to focused study sessions.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-card p-2 rounded-2xl border-2 shadow-sm">
           <Button 
            variant={sessionType === 'study' ? 'default' : 'ghost'} 
            onClick={() => { setSessionType('study'); setTimeLeft(25 * 60); setIsActive(false); }}
            className="rounded-xl font-bold"
           >
             Focus
           </Button>
           <Button 
            variant={sessionType === 'break' ? 'default' : 'ghost'} 
            onClick={() => { setSessionType('break'); setTimeLeft(5 * 60); setIsActive(false); }}
            className="rounded-xl font-bold"
           >
             Short Break
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Timer Area */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="rounded-[3rem] border-2 shadow-2xl overflow-hidden bg-gradient-to-br from-card to-muted/30">
            <CardContent className="p-12 lg:p-20 flex flex-col items-center text-center">
              <div className="relative h-64 w-64 lg:h-80 lg:w-80 flex items-center justify-center">
                {/* Background Ring */}
                <svg className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="50%" cy="50%" r="48%"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-muted/20"
                  />
                  <motion.circle
                    cx="50%" cy="50%" r="48%"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="100 100"
                    animate={{ strokeDashoffset: 100 - progress }}
                    className="text-primary"
                    style={{ strokeLinecap: 'round' }}
                  />
                </svg>
                
                <div className="relative flex flex-col items-center">
                  <span className="text-7xl lg:text-8xl font-black tracking-tighter tabular-nums">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-sm font-black uppercase tracking-[0.3em] opacity-40 mt-2">
                    {sessionType === 'study' ? 'Concentration Mode' : 'Rest Period'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6 mt-12">
                <Button 
                  size="lg" 
                  onClick={toggleTimer}
                  className="h-20 w-20 rounded-full bg-primary text-white shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all"
                >
                  {isActive ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={resetTimer}
                  className="h-14 w-14 rounded-full border-2 hover:bg-muted transition-all"
                >
                  <RotateCcw className="h-6 w-6" />
                </Button>
              </div>

              {selectedFocus && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-12 p-6 rounded-3xl bg-primary/5 border-2 border-primary/20 w-full max-w-md"
                >
                  <div className="flex items-center gap-3 justify-center text-primary mb-2">
                    <Target className="h-5 w-5" />
                    <span className="font-black uppercase tracking-widest text-xs">Current Focus Objective</span>
                  </div>
                  <h3 className="text-xl font-bold">{selectedFocus.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{selectedFocus.course}</p>
                </motion.div>
              )}
            </CardContent>
          </Card>

          {/* AI Insights Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-[2.5rem] border-2 shadow-lg bg-primary/5 border-primary/10">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  AI Pro-Tip
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-bold leading-relaxed">
                  "Based on your recent quiz results, you should spend the first 10 minutes reviewing **Middleware Architecture** before starting this assignment."
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-[2.5rem] border-2 shadow-lg bg-secondary/5 border-secondary/10">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-secondary" />
                  Smart Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-background/50 border border-border/50">
                    <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold truncate">Lecture_04_Hooks.pdf</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-background/50 border border-border/50">
                    <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
                      <FileText className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold truncate">Project_Requirements.docx</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar Context */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-2 shadow-xl h-[calc(100vh-16rem)] flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Select Focus
              </CardTitle>
              <CardDescription className="font-bold">Choose an upcoming task to link with this sprint.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden p-0">
              <ScrollArea className="h-full px-6 pb-6">
                <div className="space-y-4">
                  {assignments.filter(a => a.status !== 'completed' && new Date(a.due_date) >= new Date(new Date().setHours(0,0,0,0))).map((ass) => (
                    <button
                      key={ass.id}
                      onClick={() => setSelectedFocus(ass)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${
                        selectedFocus?.id === ass.id 
                        ? 'border-primary bg-primary/5 shadow-md scale-[1.02]' 
                        : 'border-border/50 hover:border-primary/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-sm leading-tight">{ass.title}</h4>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mt-1">{ass.course}</p>
                        </div>
                        <ArrowRight className={`h-4 w-4 text-primary transition-transform ${selectedFocus?.id === ass.id ? 'translate-x-0' : '-translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'}`} />
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-[10px] font-bold text-muted-foreground">
                          Due {new Date(ass.due_date).toLocaleDateString()}
                        </span>
                      </div>
                    </button>
                  ))}

                  {assignments.length === 0 && !isLoading && (
                    <div className="text-center py-12 space-y-4">
                       <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                          <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
                       </div>
                       <p className="text-sm font-bold text-muted-foreground">All caught up! Start a general focus session.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Productivity Stats */}
          <Card className="rounded-[2.5rem] border-2 shadow-lg bg-gradient-to-br from-muted/50 to-background">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Today's Focus</p>
                  <h3 className="text-2xl font-black">120 <span className="text-sm font-bold opacity-40">mins</span></h3>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <Clock className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
