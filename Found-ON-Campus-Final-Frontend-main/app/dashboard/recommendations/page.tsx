"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import {
  Sparkles,
  Target,
  Clock,
  Briefcase,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Info,
  CheckCircle2,
  Trash2,
  Brain,
  TrendingUp,
  Zap,
  BarChart3,
  Calendar,
  Plus,
  ArrowUpRight,
  Search,
  Filter,
  Loader2,
  X,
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Mock Data
const RECOMMENDED_COURSES = [
  {
    id: "cs-501",
    title: "Deep Learning & Neural Networks",
    code: "CS-501",
    matchScore: 98,
    workload: "+12h/week",
    difficulty: "Hard",
    career: "AI Researcher",
    alignment: 95,
    conflict: false,
    reason: "Perfect fit for your AI specialization and interests in Machine Learning.",
  },
  {
    id: "is-305",
    title: "Enterprise Architecture",
    code: "IS-305",
    matchScore: 82,
    workload: "+6h/week",
    difficulty: "Medium",
    career: "Solutions Architect",
    alignment: 78,
    conflict: true,
    conflictDetail: "Overlaps with Math 202 on Tuesdays (14:00 - 15:30)",
    reason: "Highly requested in your career track, but requires schedule adjustments.",
  },
  {
    id: "cs-412",
    title: "Cyber Security Fundamentals",
    code: "CS-412",
    matchScore: 75,
    workload: "+8h/week",
    difficulty: "Medium",
    career: "SecOps Engineer",
    alignment: 85,
    conflict: false,
    reason: "Aligns with your secondary interest in system security.",
  },
]

const DROP_SUGGESTIONS = [
  {
    course: "History of Computing",
    reason: "Low relevance to your Software Engineering goals. Dropping this will free up 4 hours weekly for Deep Learning.",
    impact: "-4h study load",
  },
]

export default function RecommendationsPage() {
  const [optimizing, setOptimizing] = useState(false)
  const [enrolling, setEnrolling] = useState<string | null>(null)
  const [selectedCourses, setSelectedCourses] = useState<string[]>([])
  const [showOptimizerModal, setShowOptimizerModal] = useState(false)

  const handleEnroll = (id: string, title: string) => {
    setEnrolling(id)
    const promise = new Promise((resolve) => setTimeout(resolve, 1500))
    toast.promise(promise, {
      loading: `Enrolling in ${title}...`,
      success: () => {
        setEnrolling(null)
        return `Successfully enrolled in ${title}!`
      },
      error: "Enrollment failed. Please try again.",
    })
  }

  const toggleSelect = (id: string) => {
    if (selectedCourses.includes(id)) {
      setSelectedCourses(selectedCourses.filter(c => c !== id))
    } else {
      setSelectedCourses([...selectedCourses, id])
    }
  }

  const runOptimizer = () => {
    setOptimizing(true)
    setTimeout(() => {
      setOptimizing(false)
      setShowOptimizerModal(true)
      toast.success("AI Optimizer found a perfect combination!")
    }, 2000)
  }

  return (
    <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        {/* Futuristic Header */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-10 border-2 border-primary/20 shadow-2xl">
          <div className="absolute top-0 right-0 w-[40%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-3xl bg-primary text-white shadow-[0_0_30px_rgba(var(--primary-rgb),0.4)] animate-pulse">
                <Brain className="h-10 w-10" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                  AI Planning Hub
                </h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                  Proactive course recommendations balanced against your goals, workload, and career track.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-background/40 backdrop-blur-xl border-2 border-primary/20 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Difficulty Tolerance</p>
                  <p className="text-lg font-black text-primary">Balanced (3.5)</p>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                        <Info className="h-4 w-4 opacity-40" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[200px] bg-background border-2 shadow-2xl">
                      <p className="text-xs">Based on your settings, AI avoids "Very Hard" courses if your workload exceeds 40h/week.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-2">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border-none">
              3 AI Matches Found
            </Badge>
            <Badge variant="outline" className="px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest border-2">
              Career Track: Data Science
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={runOptimizer}
              disabled={optimizing || selectedCourses.length < 2}
              className="h-12 px-6 bg-gradient-to-r from-primary to-secondary text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg hover:scale-105 transition-all"
            >
              {optimizing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Run Multi-Course Optimizer
            </Button>
          </div>
        </div>

        {/* Recommendations List */}
        <div className="grid grid-cols-1 gap-8">
          {RECOMMENDED_COURSES.map((course, idx) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`group relative border-2 transition-all duration-300 rounded-[2.5rem] overflow-hidden hover:shadow-2xl ${selectedCourses.includes(course.id) ? "border-primary bg-primary/[0.02]" : "border-border/40 bg-card/60 backdrop-blur-sm"
                }`}>
                <div className="flex flex-col lg:flex-row items-stretch">
                  {/* Left Signal Section */}
                  <div className="w-full lg:w-[350px] p-8 bg-muted/30 border-b lg:border-b-0 lg:border-r border-border/40 space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="h-14 w-14 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl shadow-lg shadow-primary/20">
                        {course.matchScore}%
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-tighter opacity-40">AI Match Score</p>
                        <Badge variant="outline" className="mt-1 border-primary/20 bg-primary/5 text-primary">Ultra Fit</Badge>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold opacity-60">Goal Synergy</span>
                        <span className="text-xs font-black">{course.alignment}%</span>
                      </div>
                      <Progress value={course.alignment} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 rounded-xl bg-background/50 border border-border/50">
                        <p className="text-[9px] font-black uppercase opacity-40 mb-1 flex items-center gap-1">
                          <Target className="h-3 w-3" />
                          Difficulty
                        </p>
                        <p className="text-sm font-bold">{course.difficulty}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-background/50 border border-border/50">
                        <p className="text-[9px] font-black uppercase opacity-40 mb-1 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Workload
                        </p>
                        <p className="text-sm font-bold text-rose-500 font-black">{course.workload}</p>
                      </div>
                    </div>
                  </div>

                  {/* Main Content Section */}
                  <div className="flex-1 p-8 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className="bg-muted text-foreground uppercase text-[10px] font-black">{course.code}</Badge>
                          <span className="text-sm font-bold text-muted-foreground">Elective Module</span>
                        </div>
                        <h3 className="text-xl font-black group-hover:text-primary transition-colors">{course.title}</h3>
                      </div>
                      <Button
                        onClick={() => toggleSelect(course.id)}
                        variant={selectedCourses.includes(course.id) ? "default" : "outline"}
                        className="h-10 rounded-xl font-bold"
                      >
                        {selectedCourses.includes(course.id) ? (
                          <><X className="h-4 w-4 mr-2" /> Deselect</>
                        ) : (
                          <><CheckCircle2 className="h-4 w-4 mr-2" /> Select for Analyzer</>
                        )}
                      </Button>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/5 border border-secondary/10">
                      <div className="h-10 w-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-foreground leading-relaxed">
                          "{course.reason}"
                        </p>
                      </div>
                    </div>

                    {course.conflict && (
                      <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 text-rose-600 animate-pulse">
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest">Schedule Conflict Detected</p>
                          <p className="text-sm font-bold opacity-80">{course.conflictDetail}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 border-t border-border/40">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                            <Briefcase className="h-4 w-4 opacity-40" />
                          </div>
                          <div>
                            <p className="text-[9px] font-black uppercase opacity-40">Target Role</p>
                            <p className="text-xs font-bold">{course.career}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                            <BarChart3 className="h-4 w-4 opacity-40" />
                          </div>
                          <div>
                            <p className="text-[9px] font-black uppercase opacity-40">Enrollment</p>
                            <p className="text-xs font-bold">142 Students</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        <Button variant="ghost" className="flex-1 md:flex-none h-12 rounded-xl font-bold">Course Details</Button>
                        <Button
                          onClick={() => handleEnroll(course.id, course.title)}
                          disabled={enrolling === course.id}
                          className="flex-1 md:flex-none h-12 bg-foreground text-background font-black text-xs uppercase tracking-widest px-8 rounded-xl shadow-xl hover:bg-foreground/90"
                        >
                          {enrolling === course.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ChevronRight className="h-4 w-4 mr-2" />}
                          Quick Enroll
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Optimization Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Drop Suggestions */}
          <Card className="border-2 shadow-xl bg-rose-500/5 border-rose-500/10 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-rose-500/10">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                  <TrendingUp className="h-6 w-6 rotate-180" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black text-rose-600">Smart Drop Suggestions</CardTitle>
                  <CardDescription className="text-rose-600/60 font-medium">Overloaded? AI found these optimization opportunities.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-4">
              {DROP_SUGGESTIONS.map((s, idx) => (
                <div key={idx} className="p-6 rounded-3xl bg-background/60 border-2 border-rose-500/20 flex flex-col md:flex-row items-center justify-between gap-6 group hover:border-rose-500 transition-all">
                  <div className="flex-1 space-y-2">
                    <h4 className="text-xl font-black text-rose-700">{s.course}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed italic">"{s.reason}"</p>
                    <Badge className="bg-rose-500 text-white border-none font-black text-[10px] uppercase tracking-widest">
                      {s.impact}
                    </Badge>
                  </div>
                  <Button variant="ghost" className="h-14 w-14 rounded-full hover:bg-rose-500/10 hover:text-rose-500">
                    <Trash2 className="h-6 w-6" />
                  </Button>
                </div>
              ))}
              <div className="p-4 flex items-center gap-3 text-rose-600/50">
                <Info className="h-4 w-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">Drops are suggestions only. Final decision is yours.</p>
              </div>
            </CardContent>
          </Card>

          {/* Workload Impact Visualization Placeholder */}
          <Card className="border-2 shadow-xl bg-card rounded-[2.5rem] overflow-hidden flex flex-col">
            <CardHeader className="p-8 border-b">
              <CardTitle className="text-lg font-black">Future Workload Impact</CardTitle>
              <CardDescription>Visualizing your week if all selected courses are added.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-10 space-y-8">
              <div className="relative h-48 w-48">
                <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-20" />
                <div className="absolute inset-0 border-[12px] border-muted rounded-full" />
                <div className="absolute inset-0 border-[12px] border-primary rounded-full border-r-transparent border-b-transparent animate-spin-slow" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-4xl font-black text-primary">52h</p>
                  <p className="text-[10px] font-black uppercase opacity-40">Total/Week</p>
                </div>
              </div>
              <div className="text-center space-y-2 max-w-sm">
                <p className="text-rose-500 font-bold flex items-center justify-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Workload exceeds threshold
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Adding both selected courses will push your study hours to **52h/week**, which is 12h above your comfort zone.
                </p>
              </div>
            </CardContent>
            <CardFooter className="p-8 bg-muted/20 border-t">
              <Button variant="outline" className="w-full h-12 rounded-xl font-bold uppercase tracking-widest text-[10px]">
                Recalculate with Drop Suggestions
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Multi-Course Optimizer Modal */}
        <Dialog open={showOptimizerModal} onOpenChange={setShowOptimizerModal}>
          <DialogContent className="sm:max-w-[800px] rounded-[3rem] border-2 shadow-2xl p-0 overflow-hidden">
            <div className="p-10 bg-gradient-to-br from-primary to-secondary text-white relative">
              <div className="absolute top-0 right-0 p-10 opacity-10">
                <Zap className="h-32 w-32" />
              </div>
              <Badge className="bg-white/20 text-white border-white/20 mb-4 px-3 py-1 font-black text-[10px] uppercase tracking-[0.2em]">Optimization Success</Badge>
              <DialogTitle className="text-lg font-black tracking-tighter">The Ideal Combination</DialogTitle>
              <DialogDescription className="text-white/70 text-lg mt-2">Our AI found a path that maximizes your career score while maintaining stability.</DialogDescription>
            </div>
            <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-muted/30 border border-border">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">Combined Career Score</p>
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-black text-primary">A+</span>
                    <Progress value={92} className="h-3 flex-1" />
                  </div>
                </div>
                <div className="p-6 rounded-3xl bg-muted/30 border border-border">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2">Efficiency Rating</p>
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-black text-secondary">92%</span>
                    <Badge className="bg-white text-secondary font-black border-none shadow-sm">Optimized</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-sm uppercase tracking-widest opacity-40 border-b pb-2">Proposed Path</h4>
                {selectedCourses.map(id => {
                  const c = RECOMMENDED_COURSES.find(r => r.id === id)
                  return (
                    <div key={id} className="flex items-center justify-between p-4 rounded-2xl bg-background border-2 border-primary/10 shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black">
                          {c?.matchScore}%
                        </div>
                        <div>
                          <p className="font-black text-sm">{c?.title}</p>
                          <p className="text-[10px] opacity-40 uppercase font-black">{c?.code}</p>
                        </div>
                      </div>
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                    </div>
                  )
                })}
              </div>

              <div className="p-6 rounded-[2rem] bg-secondary/5 border-2 border-dashed border-secondary/20 flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-secondary text-white flex items-center justify-center shrink-0 shadow-lg">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="text-sm text-foreground leading-relaxed italic">
                  "By combining Deep Learning with Cyber Security, we've identified a 15% reduction in study overlap through shared lecture materials, saving you approximately 3 hours per week."
                </p>
              </div>
            </div>
            <DialogFooter className="p-10 border-t bg-muted/30">
              <Button className="w-full h-16 rounded-[1.5rem] bg-foreground text-background font-black text-xl shadow-xl hover:scale-105 transition-all">
                Enroll In Unified Path
                <ArrowRight className="ml-3 h-6 w-6" />
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </motion.div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  )
}
