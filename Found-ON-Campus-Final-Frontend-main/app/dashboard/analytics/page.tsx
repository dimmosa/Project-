"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts"
import {
  ChartBar,
  TrendingUp,
  Target,
  Clock,
  CheckCircle2,
  Calendar,
  Zap,
  PieChart as PieChartIcon,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Info,
  ChevronRight,
  Brain,
  Award,
  Loader2,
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

// Mock Data
const completionData = [
  { name: "Mon", planned: 8, actual: 6 },
  { name: "Tue", planned: 10, actual: 9 },
  { name: "Wed", planned: 12, actual: 12 },
  { name: "Thu", planned: 8, actual: 7 },
  { name: "Fri", planned: 14, actual: 11 },
  { name: "Sat", planned: 6, actual: 6 },
  { name: "Sun", planned: 4, actual: 5 },
]

const productivityData = [
  { time: "08:00", score: 65 },
  { time: "10:00", score: 85 },
  { time: "12:00", score: 45 },
  { time: "14:00", score: 75 },
  { time: "16:00", score: 90 },
  { time: "18:00", score: 55 },
  { time: "20:00", score: 80 },
  { time: "22:00", score: 35 },
]

const workloadData = [
  { name: "CS-401 (AI)", value: 35, color: "#3B82F6" },
  { name: "MATH-202", value: 25, color: "#8B5CF6" },
  { name: "PHY-301", value: 20, color: "#10B981" },
  { name: "GE-101", value: 10, color: "#F59E0B" },
  { name: "Electives", value: 10, color: "#EF4444" },
]

const gpaData = [
  { name: "Target GPA", value: 3.8, fill: "#3B82F6" },
]

export default function AnalyticsPage() {
  const [isExporting, setIsExporting] = useState(false)
  const [timeFilter, setTimeFilter] = useState("week")

  const handleExport = () => {
    setIsExporting(true)
    const promise = new Promise((resolve) => setTimeout(resolve, 2000))

    toast.promise(promise, {
      loading: "Generating performance report...",
      success: () => {
        setIsExporting(false)
        return "Performance PDF exported successfully!"
      },
      error: "Failed to generate report.",
    })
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
          <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-primary/20 to-transparent rounded-full blur-[120px] pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6 text-center md:text-left">
              <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                <ChartBar className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                  Analytics & Insights
                </h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-xl">
                  Visual statistics highlighting your study patterns and academic growth.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Select value={timeFilter} onValueChange={(v) => {
                setTimeFilter(v)
                toast.info(`Analytics view updated for the past ${v}`)
              }}>
                <SelectTrigger className="w-40 h-12 rounded-xl bg-background/50 backdrop-blur border-border/50">
                  <SelectValue placeholder="Timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Past Week</SelectItem>
                  <SelectItem value="month">Past Month</SelectItem>
                  <SelectItem value="semester">This Semester</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleExport} disabled={isExporting} className="h-12 px-6 bg-primary text-white font-bold rounded-xl shadow-xl hover:scale-105 transition-all">
                {isExporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                Export PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Top KPIs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Target GPA Progress", value: "3.72", target: "3.80", icon: Target, trend: "+0.15", color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "Study Hours Completed", value: "42.5h", target: "50h", icon: Clock, trend: "+12%", color: "text-purple-500", bg: "bg-purple-500/10" },
            { label: "Goal Completion Rate", value: "88%", target: "95%", icon: CheckCircle2, trend: "-2%", color: "text-emerald-500", bg: "bg-emerald-500/10" },
            { label: "AI Productivity Score", value: "92", target: "100", icon: Zap, trend: "+5", color: "text-amber-500", bg: "bg-amber-500/10" },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border-2 shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden bg-card/40 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-2xl ${kpi.bg} ${kpi.color}`}>
                      <kpi.icon className="h-6 w-6" />
                    </div>
                    <Badge variant="outline" className={`font-bold ${kpi.trend.startsWith('+') ? 'text-emerald-500 bg-emerald-500/5' : 'text-rose-500 bg-rose-500/5'}`}>
                      {kpi.trend.startsWith('+') ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                      {kpi.trend}
                    </Badge>
                  </div>
                  <h3 className="text-3xl font-black">{kpi.value}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm font-bold opacity-60 uppercase tracking-tighter">{kpi.label}</p>
                    <span className="text-xs font-bold text-muted-foreground/40">Target {kpi.target}</span>
                  </div>
                  <Progress value={(parseFloat(kpi.value) / parseFloat(kpi.target)) * 100} className="h-1.5 mt-4" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Completion Rate Chart */}
          <Card className="border-2 shadow-2xl bg-card/60 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-border/40">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-black flex items-center gap-3">
                    <TrendingUp className="h-6 w-6 text-primary" />
                    Completion Rate Tracking
                  </CardTitle>
                  <CardDescription>Comparison between planned vs. actual task completion</CardDescription>
                </div>
                <Badge className="bg-primary/10 text-primary border-none text-xs font-black uppercase px-3 py-1">Last 7 Days</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={completionData}>
                    <defs>
                      <linearGradient id="plannedGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#64748B' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#64748B' }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                      itemStyle={{ fontWeight: 800, fontSize: '13px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Line
                      type="monotone"
                      dataKey="planned"
                      stroke="#3B82F6"
                      strokeWidth={4}
                      dot={{ r: 6, fill: '#fff', strokeWidth: 3, stroke: '#3B82F6' }}
                      activeDot={{ r: 8, strokeWidth: 0, fill: '#3B82F6' }}
                      animationDuration={1500}
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      stroke="#10B981"
                      strokeWidth={4}
                      dot={{ r: 6, fill: '#fff', strokeWidth: 3, stroke: '#10B981' }}
                      activeDot={{ r: 8, strokeWidth: 0, fill: '#10B981' }}
                      animationDuration={1500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Workload Distribution */}
          <Card className="border-2 shadow-2xl bg-card/60 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-border/40">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-black flex items-center gap-3">
                    <PieChartIcon className="h-6 w-6 text-secondary" />
                    Workload Distribution
                  </CardTitle>
                  <CardDescription>Time balance across different academic courses</CardDescription>
                </div>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-secondary/10">
                  <Info className="h-5 w-5 text-secondary" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-8 flex flex-col md:flex-row items-center gap-10">
              <div className="h-[300px] w-full md:w-[60%]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={workloadData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {workloadData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-4 w-full">
                {workloadData.map((item) => (
                  <div key={item.name} className="flex flex-col gap-1.5 p-3 rounded-2xl hover:bg-muted/50 transition-colors border-2 border-transparent hover:border-border/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-bold text-sm truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="font-black text-sm">{item.value}%</span>
                    </div>
                    <Progress value={item.value} className="h-1" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Insights Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Productivity Trends */}
          <Card className="lg:col-span-8 border-2 shadow-2xl bg-card/60 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-border/40 bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-black flex items-center gap-3">
                    <Zap className="h-6 w-6 text-amber-500" />
                    Daily Productivity Trends
                  </CardTitle>
                  <CardDescription>Visualization of peak focus times during the day</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge className="bg-amber-500/10 text-amber-600 border-none font-black text-[10px] uppercase">Peak Focus: 16:00</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivityData}>
                    <defs>
                      <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.3} />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700 }} dy={10} />
                    <YAxis hide />
                    <Tooltip cursor={{ stroke: '#F59E0B', strokeWidth: 2 }} />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#F59E0B"
                      strokeWidth={4}
                      fillOpacity={1}
                      fill="url(#colorProd)"
                      animationDuration={2000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-5">
                <Brain className="h-8 w-8 text-amber-500 mt-1 shrink-0" />
                <div>
                  <h4 className="font-black text-amber-600 uppercase tracking-widest text-xs">AI Insight</h4>
                  <p className="text-muted-foreground text-sm mt-1 leading-relaxed">
                    You show maximum cognitive efficiency between **10:00 AM and 11:30 AM**. Consider rescheduling your most challenging subjects to this time for better retention.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Reports List */}
          <Card className="lg:col-span-4 border-2 shadow-2xl bg-card/60 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-border/40">
              <CardTitle className="text-2xl font-black flex items-center gap-3">
                <Award className="h-6 w-6 text-emerald-500" />
                Performance Report
              </CardTitle>
              <CardDescription>Recent achievements & focus areas</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-4">
                <h5 className="font-black uppercase tracking-widest text-[10px] text-emerald-600">Achievements</h5>
                {[
                  "Math Project delivered 2 days early",
                  "Maintained 40h+ study week streak",
                  "AI Score increased by +8 points",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="text-sm font-bold opacity-80">{item}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-4 border-t border-border/40">
                <h5 className="font-black uppercase tracking-widest text-[10px] text-rose-600">Areas for Improvement</h5>
                {[
                  "Sleep consistency down by 15%",
                  "PHY-301 workload starting to lag",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10">
                    <Info className="h-5 w-5 text-rose-500" />
                    <span className="text-sm font-bold opacity-80">{item}</span>
                  </div>
                ))}
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full h-12 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-bold mt-4">
                    View Comprehensive Report
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] rounded-[2.5rem] border-2 shadow-2xl p-8">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black tracking-tight">Academic Performance Summary</DialogTitle>
                    <DialogDescription className="text-lg">Detailed breakdown for Fall 2025 Semester</DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-6 py-10">
                    <div className="p-6 rounded-3xl bg-muted/40 space-y-2">
                      <p className="text-xs font-black uppercase opacity-50 tracking-widest">Global Rank</p>
                      <p className="text-3xl font-black text-primary">Top 5%</p>
                      <p className="text-sm text-muted-foreground mt-2 border-t pt-2 border-border/40">Compared to peers in CS</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-muted/40 space-y-2">
                      <p className="text-xs font-black uppercase opacity-50 tracking-widest">Consistency</p>
                      <p className="text-3xl font-black text-secondary">A+</p>
                      <p className="text-sm text-muted-foreground mt-2 border-t pt-2 border-border/40">Stability of study patterns</p>
                    </div>
                    <div className="col-span-2 p-6 rounded-3xl bg-primary/5 border border-primary/10">
                      <h5 className="font-bold flex items-center gap-2 mb-3">
                        <Sparkles className="h-5 w-5 text-primary" />
                        AI Future Prediction
                      </h5>
                      <p className="text-sm italic text-muted-foreground">
                        "Based on your current trajectory and consistency in CS-401, our model predicts a 94% probability of achieving an A grade if you maintain your current focus for the next 3 weeks."
                      </p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleExport} className="w-full h-14 bg-gradient-to-r from-primary to-secondary text-white font-black text-lg rounded-2xl shadow-xl">
                      Download Official Extract
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>

        {/* GPA Radial Gauge Component - Floating on Bottom */}
        <div className="fixed bottom-10 right-10 z-50 group">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            className="p-1 rounded-[2.5rem] bg-gradient-to-br from-primary via-secondary to-accent shadow-2xl cursor-pointer"
            onClick={() => toast.info("Your target GPA is 3.8. Keep it up!")}
          >
            <div className="bg-background rounded-[2.3rem] p-6 flex items-center gap-6">
              <div className="relative h-24 w-24">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    innerRadius="70%"
                    outerRadius="100%"
                    data={gpaData}
                    startAngle={180}
                    endAngle={-180}
                    barSize={20}
                  >
                    <RadialBar
                      background={{ fill: '#eee' }}
                      dataKey="value"
                      cornerRadius={15}
                      fill="#3B82F6"
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-primary">3.72</span>
                  <span className="text-[10px] font-black opacity-30 -mt-1 uppercase">Current</span>
                </div>
              </div>
              <div className="pr-4">
                <h4 className="font-black text-sm uppercase tracking-widest text-primary">Goal Monitor</h4>
                <p className="text-xs text-muted-foreground mt-1">98% of Target GPA reached</p>
                <Badge className="mt-2 bg-emerald-500/10 text-emerald-600 border-none font-black text-[9px] uppercase px-3">On Track</Badge>
              </div>
            </div>
          </motion.div>
        </div>

      </motion.div>

      {/* Global Aesthetics Style */}
      <style jsx global>{`
        .recharts-cartesian-grid-horizontal line {
          stroke: #E2E8F0;
        }
        .recharts-tooltip-cursor {
          stroke: #3B82F6;
          stroke-width: 2px;
        }
      `}</style>
    </div>
  )
}
