"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Brain, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  LayoutGrid,
  Zap,
  ChevronRight,
  History,
  Trash2,
  Trophy,
  Plus,
  X,
  ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface StudyBlock {
  id: number | string;
  title: string;
  course: string;
  type: 'Mission' | 'Lecture' | 'Meeting';
  priority: 'Critical' | 'High' | 'Normal';
  dueDate?: string;
  estimatedTime?: string;
  reason?: string;
}

interface SavedPlan {
  id: number;
  title: string;
  plan_data: {
    missions: StudyBlock[];
    suggestions: string[];
  };
  created_at: string;
}

export default function AIStudyPathPage() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentPlan, setCurrentPlan] = useState<SavedPlan | null>(null)
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  // Date Range State
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchPlanHistory()
  }, [])

  const fetchPlanHistory = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai-planner/plans`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setSavedPlans(data)
      }
    } catch (err) {
      console.error("Fetch history error:", err)
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleGenerateClick = () => {
    setIsModalOpen(true)
  }

  const generatePlan = async () => {
    setIsGenerating(true)
    setIsModalOpen(false)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai-planner/study-path?startDate=${dateRange.start}&endDate=${dateRange.end}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      
      if (response.ok) {
        const saveRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai-planner/plans`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            title: `Plan: ${dateRange.start} to ${dateRange.end}`,
            planData: data
          })
        })
        const savedPlan = await saveRes.json()
        
        if (saveRes.ok) {
          setCurrentPlan(savedPlan)
          setSavedPlans([savedPlan, ...savedPlans])
          toast.success("AI Study Plan Generated for the selected range!")
        }
      }
    } catch (err) {
      toast.error("Failed to generate plan")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDeletePlan = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm("Delete this study plan?")) return
    
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai-planner/plans/${id}`, {
        method: 'DELETE',
        headers: { "Authorization": `Bearer ${token}` }
      })
      if (response.ok) {
        setSavedPlans(savedPlans.filter(p => p.id !== id))
        if (currentPlan?.id === id) setCurrentPlan(null)
        toast.info("Plan deleted")
      }
    } catch (err) {
      toast.error("Delete failed")
    }
  }

  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-background">
      {/* Plan History Sidebar */}
      <div className="w-full lg:w-80 border-r bg-muted/10 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Plan History
          </h2>
          <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setCurrentPlan(null)}>
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-150px)]">
          <div className="space-y-3 pr-4">
            {loadingHistory ? (
              [1,2,3].map(i => <div key={i} className="h-20 rounded-2xl bg-muted animate-pulse" />)
            ) : savedPlans.length > 0 ? (
              savedPlans.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setCurrentPlan(plan)}
                  className={`group relative p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    currentPlan?.id === plan.id ? 'border-primary bg-primary/5' : 'hover:border-primary/20 bg-card'
                  }`}
                >
                  <p className="font-bold text-sm line-clamp-1">{plan.title}</p>
                  <p className="text-[10px] uppercase font-bold opacity-40 mt-1">
                    {new Date(plan.created_at).toLocaleDateString()}
                  </p>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => handleDeletePlan(plan.id, e)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:bg-red-50 text-xs"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-10 opacity-40 italic text-sm">No saved plans yet.</div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 lg:p-8 space-y-10 overflow-y-auto">
        {!currentPlan ? (
          <div className="text-center space-y-6 py-20 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-[3rem] border-2 border-dashed border-primary/20 max-w-4xl mx-auto">
            <div className="inline-block p-4 rounded-full bg-primary/10 mb-2">
              <Brain className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl lg:text-5xl font-black tracking-tighter">AI Study <span className="text-primary italic">Architect</span></h1>
              <p className="text-muted-foreground text-lg font-medium max-w-2xl mx-auto px-6">
                Define your timeframe and let AI build the most efficient study path for your upcoming assignments.
              </p>
            </div>
            <Button 
              onClick={handleGenerateClick} 
              disabled={isGenerating}
              className="h-16 px-12 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-2xl hover:scale-105 transition-all group"
            >
              {isGenerating ? (
                <>
                  <Zap className="mr-2 h-5 w-5 animate-spin" />
                  Building Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                  Generate Custom AI Study Plan
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
            <div className="xl:col-span-3 space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <Badge variant="outline" className="mb-2 rounded-full border-2 font-bold px-4 text-primary">STUDY ROADMAP</Badge>
                  <h2 className="text-3xl font-black tracking-tight">{currentPlan.title}</h2>
                </div>
                <Button variant="outline" className="rounded-xl border-2" onClick={() => setCurrentPlan(null)}>
                  Create New Plan
                </Button>
              </div>

              <div className="grid gap-4">
                {currentPlan.plan_data.missions.length > 0 ? (
                  currentPlan.plan_data.missions.map((block, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="rounded-[2rem] border-2 hover:border-primary/40 transition-all shadow-lg overflow-hidden group">
                        <CardContent className="p-0">
                          <div className="flex flex-col md:flex-row md:items-center">
                            <div className={`w-full md:w-32 p-6 text-center border-b md:border-b-0 md:border-r-2 flex flex-col items-center justify-center gap-1 ${
                              block.priority === 'Critical' ? 'bg-red-500/10' : 
                              block.priority === 'High' ? 'bg-orange-500/10' : 'bg-blue-500/10'
                            }`}>
                              <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Priority</span>
                              <span className={`text-sm font-black uppercase ${
                                block.priority === 'Critical' ? 'text-red-500' : 
                                block.priority === 'High' ? 'text-orange-500' : 'text-blue-500'
                              }`}>{block.priority}</span>
                            </div>

                            <div className="flex-1 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <Badge className="bg-primary/10 text-primary border-none rounded-lg font-black text-[10px] uppercase tracking-widest">
                                    {block.course}
                                  </Badge>
                                  <div className="flex items-center gap-1.5 text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span className="text-xs font-bold uppercase">{block.estimatedTime || "1.5h"}</span>
                                  </div>
                                </div>
                                <h3 className="text-2xl font-bold tracking-tight">{block.title}</h3>
                                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2 italic opacity-80">
                                  <Info className="h-4 w-4 text-primary shrink-0" />
                                  {block.reason}
                                </p>
                              </div>

                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <div className="text-right">
                                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Deadline</p>
                                  <p className="text-sm font-black text-rose-500">
                                    {block.dueDate ? new Date(block.dueDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-20 text-center space-y-4 bg-muted/20 rounded-[2rem] border-2 border-dashed">
                    <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground" />
                    <p className="text-muted-foreground font-medium">No assignments found in this date range.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-8">
              <div className="flex items-center gap-2 px-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                <h2 className="text-lg font-black uppercase tracking-widest opacity-60">AI Insights</h2>
              </div>
              <div className="space-y-4">
                {currentPlan.plan_data.suggestions.map((suggestion, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <Card className="rounded-[2rem] border-2 bg-card shadow-md">
                      <CardContent className="p-6 flex gap-4 text-sm italic text-muted-foreground">
                        <Brain className="h-4 w-4 text-primary shrink-0" />
                        "{suggestion}"
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Generation Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-4 border-primary/20 bg-background/95 backdrop-blur-xl">
          <DialogHeader className="items-center text-center">
            <div className="p-4 rounded-full bg-primary/10 mb-2">
              <Calendar className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight">Select Date Range</DialogTitle>
            <DialogDescription className="font-medium text-muted-foreground">
              Choose the timeframe you want to plan for.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="start" className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Start Date</Label>
              <Input
                id="start"
                type="date"
                min={todayStr}
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="rounded-xl border-2 h-12 font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end" className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">End Date</Label>
              <Input
                id="end"
                type="date"
                min={dateRange.start}
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="rounded-xl border-2 h-12 font-bold"
              />
            </div>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button 
              onClick={generatePlan} 
              className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl"
            >
              Generate Study Path
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
