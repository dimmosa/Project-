"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
    Zap,
    Clock,
    Calendar,
    Sparkles,
    Brain,
    Target,
    Coffee,
    Sun,
    Moon,
    AlertTriangle,
    CheckCircle2,
    ChevronRight,
    TrendingUp,
    Settings2,
    MoreVertical,
    Loader2,
    Info,
    CalendarDays,
    ZapOff,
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

export default function PlannerPage() {
    const [isGenerating, setIsGenerating] = useState(false)
    const [examMode, setExamMode] = useState(false)
    const [sessionLength, setSessionLength] = useState(50)
    const [breakLength, setBreakLength] = useState(10)

    const handleGeneratePlan = () => {
        setIsGenerating(true)
        const promise = new Promise((resolve) => setTimeout(resolve, 3000))

        toast.promise(promise, {
            loading: "AI Orchestrator is analyzing your load...",
            success: () => {
                setIsGenerating(false)
                return "Weekly Study Plan generated and synced with your calendar!"
            },
            error: "Optimization failed. Please check your course load.",
        })
    }

    const todayFocus = [
        { title: "Calculus Deep Dive", duration: "2h", priority: "high", reason: "Exam in 3 days", icon: Target, color: "text-rose-500", bg: "bg-rose-500/10" },
        { title: "Physics Lab Synthesis", duration: "1.5h", priority: "medium", reason: "Weekly deadline", icon: Brain, color: "text-blue-500", bg: "bg-blue-500/10" },
        { title: "Logic Systems Review", duration: "1h", priority: "low", reason: "Routine consistency", icon: Sparkles, color: "text-purple-500", bg: "bg-purple-500/10" },
    ]

    return (
        <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
            >
                {/* Advanced Header */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/15 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[45%] h-full bg-gradient-to-l from-primary/20 to-transparent rounded-full blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-10">
                        <div className="flex items-center gap-8">
                            <div className="p-5 rounded-[2rem] bg-white/20 backdrop-blur-3xl border border-white/30 shadow-2xl flex items-center justify-center relative">
                                <Zap className="h-12 w-12 text-primary fill-primary/20" />
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="absolute -top-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full border-2 border-white"
                                />
                            </div>
                            <div>
                                <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                    Study Orchestrator
                                </h1>
                                <p className="text-lg text-muted-foreground mt-2 max-w-2xl">
                                    AI-driven weekly scheduling that balances high-intensity prep with essential rest.
                                </p>
                            </div>
                        </div>
                        <Button
                            onClick={handleGeneratePlan}
                            disabled={isGenerating}
                            className="h-14 px-8 bg-primary/95 text-white font-black text-sm rounded-2xl shadow-xl hover:scale-105 transition-all"
                        >
                            {isGenerating ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : <Sparkles className="h-6 w-6 mr-3" />}
                            Re-Calculate Weekly Plan
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left: Configuration & Preferences */}
                    <div className="lg:col-span-4 space-y-8">
                        <Card className="border-2 shadow-xl bg-card/60 backdrop-blur-sm rounded-[2.5rem] overflow-hidden">
                            <CardHeader className="p-8 border-b">
                                <CardTitle className="text-lg font-black flex items-center gap-3">
                                    <Settings2 className="h-6 w-6 text-primary" />
                                    Plan Parameters
                                </CardTitle>
                                <CardDescription>Tailor the AI to your biological rhythm.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 space-y-10">
                                {/* Session Length */}
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Study Session</Label>
                                        <span className="text-sm font-black text-primary">{sessionLength} mins</span>
                                    </div>
                                    <Slider
                                        value={[sessionLength]}
                                        onValueChange={(v) => setSessionLength(v[0])}
                                        min={25} max={90} step={5}
                                    />
                                    <p className="text-[10px] text-muted-foreground italic">Standard Pomodoro is 25m. Deep work suggested: 50m+.</p>
                                </div>

                                {/* Break Intervals */}
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-xs font-black uppercase tracking-widest opacity-60">Rest Intervals</Label>
                                        <span className="text-sm font-black text-secondary">{breakLength} mins</span>
                                    </div>
                                    <Slider
                                        value={[breakLength]}
                                        onValueChange={(v) => setBreakLength(v[0])}
                                        min={5} max={30} step={5}
                                    />
                                </div>

                                {/* Peak Hours (Golden Hours) */}
                                <div className="space-y-4">
                                    <Label className="text-xs font-black uppercase tracking-widest opacity-60">Concentration Peak</Label>
                                    <Select defaultValue="morning">
                                        <SelectTrigger className="h-14 rounded-2xl border-2 hover:bg-muted/50 transition-all font-bold">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="morning" className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <Sun className="h-4 w-4 text-amber-500" /> Morning (08:00 - 12:00)
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="afternoon">
                                                <div className="flex items-center gap-3 text-orange-500">
                                                    <Coffee className="h-4 w-4" /> Afternoon (13:00 - 17:00)
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="night">
                                                <div className="flex items-center gap-3 text-indigo-500">
                                                    <Moon className="h-4 w-4" /> Night Owl (20:00 - 00:00)
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Exam Mode Toggle */}
                                <div className="pt-6 border-t flex items-center justify-between">
                                    <div className="space-y-1">
                                        <h4 className="font-black text-rose-500 flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4" />
                                            Exam Intensive Mode
                                        </h4>
                                        <p className="text-[10px] opacity-40 font-bold uppercase tracking-tighter">Prioritize core revision</p>
                                    </div>
                                    <Switch
                                        checked={examMode}
                                        onCheckedChange={(val) => {
                                            setExamMode(val)
                                            if (val) toast.info("Exam Intensive Mode Activated: All free blocks converted to revision cycles.")
                                        }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Break Management Suggestion */}
                        <Card className="border-2 shadow-xl bg-emerald-500/5 border-emerald-500/10 rounded-[2.5rem] p-8 space-y-4">
                            <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                                <Coffee className="h-6 w-6" />
                            </div>
                            <h4 className="text-xl font-black">Burnout Prevention</h4>
                            <p className="text-sm text-uted-foreground leading-relaxed">
                                The AI has inserted **45-minute active recovery** blocks after every 3 deep work sessions to maintain long-term neurological health.
                            </p>
                        </Card>
                    </div>

                    {/* Right: Today's Focus & Distribution */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Today's Focus Section */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h2 className="text-lg font-black flex items-center gap-3">
                                    <Target className="h-6 w-6 text-primary" />
                                    Today's Focus
                                </h2>
                                <Badge variant="outline" className="px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest border-2">
                                    {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                </Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {todayFocus.map((item, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.1 }}
                                    >
                                        <Card className="border-2 group hover:border-primary/40 hover:shadow-2xl transition-all rounded-[2.5rem] overflow-hidden bg-white/40 backdrop-blur-xl h-full flex flex-col">
                                            <CardHeader className="p-8 pb-4">
                                                <div className={`h-12 w-12 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center mb-4`}>
                                                    <item.icon className="h-6 w-6" />
                                                </div>
                                                <CardTitle className="text-lg font-black">{item.title}</CardTitle>
                                                <Badge className={`${item.bg} ${item.color} border-none font-black text-[10px] uppercase w-fit mt-2`}>
                                                    {item.priority} Priority
                                                </Badge>
                                            </CardHeader>
                                            <CardContent className="p-8 pt-0 flex-1">
                                                <p className="text-sm text-muted-foreground leading-relaxed italic opacity-80">
                                                    "{item.reason}"
                                                </p>
                                                <div className="mt-6 flex items-center gap-3 text-xs font-black uppercase tracking-widest opacity-40">
                                                    <Clock className="h-4 w-4" />
                                                    Allocated: {item.duration}
                                                </div>
                                            </CardContent>
                                            <CardFooter className="p-8 pt-0 mt-auto">
                                                <Button variant="ghost" className="w-full h-12 rounded-xl border-2 hover:bg-primary hover:text-white group-hover:border-primary transition-all font-bold uppercase text-[10px] tracking-widest">
                                                    Start Session
                                                    <ChevronRight className="ml-2 h-4 w-4" />
                                                </Button>
                                            </CardFooter>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Study Distribution Summary */}
                        <Card className="border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/60 backdrop-blur-sm">
                            <CardHeader className="p-8 border-b">
                                <CardTitle className="text-lg font-black">Weekly Block Distribution</CardTitle>
                                <CardDescription>How the AI has balanced your time across courses.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-8">
                                        {[
                                            { course: "Calculus I", hours: 14, color: "bg-rose-500", total: 40 },
                                            { course: "Physics 201", hours: 10, color: "bg-blue-500", total: 40 },
                                            { course: "Database Systems", hours: 8, color: "bg-purple-500", total: 40 },
                                            { course: "AI-401 Specialization", hours: 8, color: "bg-emerald-500", total: 40 },
                                        ].map((c) => (
                                            <div key={c.course} className="space-y-3">
                                                <div className="flex justify-between items-center text-sm font-bold">
                                                    <span className="opacity-60">{c.course}</span>
                                                    <span>{c.hours}h</span>
                                                </div>
                                                <Progress value={(c.hours / c.total) * 100} className="h-2" />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-8 rounded-[2rem] bg-primary/5 border-2 border-dashed border-primary/20">
                                        <div className="text-center space-y-4">
                                            <div className="h-16 w-16 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto">
                                                <TrendingUp className="h-8 w-8 text-primary" />
                                            </div>
                                            <h4 className="text-lg font-black">Stability Index</h4>
                                            <p className="text-5xl font-black text-primary">94%</p>
                                            <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                                                Your current schedule has a high stability score, meaning minimal chance of late-night fatigue.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* AI Insight Box */}
                        <div className="p-8 rounded-[2.5rem] bg-gradient-to-r from-primary to-secondary text-white shadow-2xl flex flex-col md:flex-row items-center gap-8 group overflow-hidden relative">
                            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                            <div className="h-20 w-20 bg-white/20 backdrop-blur-xl rounded-[1.5rem] flex items-center justify-center shrink-0 border border-white/30">
                                <Brain className="h-10 w-10 text-white" />
                            </div>
                            <div className="space-y-2 relative z-10 text-center md:text-left">
                                <h4 className="text-xl font-black uppercase tracking-[0.2em] opacity-80">Proactive Tip: Circadian Sync</h4>
                                <p className="text-lg font-medium leading-relaxed italic">
                                    "Calculus is your most cognitive-heavy task. I've placed it exactly at **08:30 AM** tomorrow as your bio-rhythm shows peak logical processing during that window."
                                </p>
                            </div>
                            <Button variant="ghost" className="h-14 px-8 rounded-xl bg-white/10 hover:bg-white text-white hover:text-primary font-black uppercase text-[10px] tracking-widest relative z-10 transition-all">
                                Agree & Sync
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Global Footer Disclaimer */}
                <div className="text-center pb-10 opacity-30 flex items-center justify-center gap-4">
                    <Info className="h-4 w-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">
                        AI recommendations are based on your past performance and stated difficulty tolerance. Adjust parameters for more aggressive planning.
                    </p>
                </div>

            </motion.div>

            <style jsx global>{`
        .recharts-responsive-container {
          filter: drop-shadow(0 10px 15px rgba(0,0,0,0.1));
        }
      `}</style>
        </div>
    )
}
