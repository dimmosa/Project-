"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import Link from "next/link"
import {
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    MessageSquare,
    Eye,
    BookOpen,
    Clock,
    Target,
    BarChart3,
    Users,
    Zap,
    Calendar,
} from "lucide-react"

interface WorkloadStudent {
    id: string
    name: string
    email: string
    avatar: string
    major: string
    year: string
    credits: number
    studyHours: number
    completionRate: number
    courses: Array<{ name: string; difficulty: string; hours: number }>
    issues: string[]
    severity: "critical" | "warning"
    lastUpdated: string
}

const MOCK_AT_RISK: WorkloadStudent[] = [
    {
        id: "1",
        name: "John Smith",
        email: "john.s@university.edu",
        avatar: "https://i.pravatar.cc/150?img=4",
        major: "Computer Science",
        year: "Junior",
        credits: 24,
        studyHours: 58,
        completionRate: 78,
        courses: [
            { name: "AI-401", difficulty: "Hard", hours: 12 },
            { name: "DB-301", difficulty: "Medium", hours: 8 },
            { name: "WEB-302", difficulty: "Hard", hours: 10 },
            { name: "ALG-401", difficulty: "Hard", hours: 14 },
            { name: "NET-301", difficulty: "Medium", hours: 8 },
            { name: "SEC-401", difficulty: "Hard", hours: 6 },
        ],
        issues: ["Exceeds 21 credit hours", "4 hard courses", "58 study hours/week"],
        severity: "critical",
        lastUpdated: "2 hours ago",
    },
    {
        id: "2",
        name: "Lisa Anderson",
        email: "lisa.a@university.edu",
        avatar: "https://i.pravatar.cc/150?img=5",
        major: "Information Systems",
        year: "Sophomore",
        credits: 18,
        studyHours: 42,
        completionRate: 92,
        courses: [
            { name: "BUS-201", difficulty: "Easy", hours: 6 },
            { name: "DB-201", difficulty: "Medium", hours: 8 },
            { name: "STAT-201", difficulty: "Hard", hours: 10 },
            { name: "MGT-201", difficulty: "Medium", hours: 7 },
            { name: "ACC-201", difficulty: "Medium", hours: 7 },
            { name: "MKT-201", difficulty: "Easy", hours: 4 },
        ],
        issues: ["Schedule conflicts detected", "High workload for sophomore"],
        severity: "warning",
        lastUpdated: "1 hour ago",
    },
]

export default function WorkloadPage() {
    const [students] = useState<WorkloadStudent[]>(MOCK_AT_RISK)
    const [activeTab, setActiveTab] = useState("all")

    const filteredStudents = students.filter(s => {
        if (activeTab === "critical") return s.severity === "critical"
        if (activeTab === "warning") return s.severity === "warning"
        return true
    })

    const handleSendMessage = (studentName: string) => {
        toast.success(`Opening chat with ${studentName}...`)
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "Hard": return "text-red-500 bg-red-500/10"
            case "Medium": return "text-orange-500 bg-orange-500/10"
            default: return "text-green-500 bg-green-500/10"
        }
    }

    const workloadStats = [
        { label: "Total At-Risk", value: students.length, icon: AlertTriangle, color: "from-red-500 to-pink-500" },
        { label: "Critical Cases", value: students.filter(s => s.severity === "critical").length, icon: AlertTriangle, color: "from-red-600 to-red-500" },
        { label: "Warnings", value: students.filter(s => s.severity === "warning").length, icon: TrendingUp, color: "from-orange-500 to-amber-500" },
        { label: "Avg Workload", value: "19.2 hrs", icon: Clock, color: "from-blue-500 to-cyan-500" },
    ]

    return (
        <div className="p-2 lg:p-4 space-y-6 mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-red-500/15 via-orange-500/10 to-yellow-500/15 p-8 border-2 border-red-500/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[40%] h-full bg-red-500/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-xl">
                                <TrendingUp className="h-8 w-8 text-red-500" />
                            </div>
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                    Workload Monitor
                                </h1>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Track and manage students with workload concerns
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {workloadStats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card className="border-2 shadow-lg">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                                            <stat.icon className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black mb-1">{stat.value}</p>
                                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{stat.label}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full max-w-md grid-cols-3">
                        <TabsTrigger value="all">All ({students.length})</TabsTrigger>
                        <TabsTrigger value="critical" className="text-red-500">
                            Critical ({students.filter(s => s.severity === "critical").length})
                        </TabsTrigger>
                        <TabsTrigger value="warning" className="text-orange-500">
                            Warning ({students.filter(s => s.severity === "warning").length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab} className="space-y-4 mt-6">
                        {filteredStudents.length === 0 ? (
                            <Card className="border-2">
                                <CardContent className="p-12 text-center">
                                    <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-green-500" />
                                    <p className="text-lg font-bold text-muted-foreground">No students in this category</p>
                                    <p className="text-sm text-muted-foreground mt-2">All students are managing their workload well!</p>
                                </CardContent>
                            </Card>
                        ) : (
                            filteredStudents.map((student, index) => (
                                <motion.div
                                    key={student.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className={`border-2 shadow-lg ${student.severity === "critical" ? "border-red-500/30" : "border-orange-500/30"}`}>
                                        <CardHeader className="pb-4">
                                            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                                                <div className="flex items-center gap-4">
                                                    <Avatar className="h-16 w-16 border-4 border-primary/20">
                                                        <AvatarImage src={student.avatar} />
                                                        <AvatarFallback className="text-lg font-black">
                                                            {student.name.split(' ').map(n => n[0]).join('')}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <h3 className="text-xl font-black">{student.name}</h3>
                                                            <Badge className={`${student.severity === "critical" ? "bg-red-500" : "bg-orange-500"} text-white border-none`}>
                                                                {student.severity.toUpperCase()}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">{student.email}</p>
                                                        <div className="flex flex-wrap gap-2 mt-2">
                                                            <Badge variant="outline">{student.major}</Badge>
                                                            <Badge variant="outline">{student.year}</Badge>
                                                            <Badge variant="outline">Updated {student.lastUpdated}</Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleSendMessage(student.name)}
                                                        className="gap-2"
                                                    >
                                                        <MessageSquare className="h-4 w-4" />
                                                        Message
                                                    </Button>
                                                    <Link href={`/advisor-dashboard/students?id=${student.id}`}>
                                                        <Button size="sm" className="gap-2">
                                                            <Eye className="h-4 w-4" />
                                                            View Profile
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-6">
                                            {/* Workload Overview */}
                                            <div className="grid md:grid-cols-3 gap-4">
                                                <div className="p-4 rounded-xl bg-muted/50 border-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <BookOpen className="h-5 w-5 text-primary" />
                                                        <p className="text-sm font-bold text-muted-foreground">Credit Hours</p>
                                                    </div>
                                                    <p className="text-3xl font-black">{student.credits}</p>
                                                    <Progress value={(student.credits / 24) * 100} className="mt-2 h-2" />
                                                </div>

                                                <div className="p-4 rounded-xl bg-muted/50 border-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Clock className="h-5 w-5 text-primary" />
                                                        <p className="text-sm font-bold text-muted-foreground">Study Hours/Week</p>
                                                    </div>
                                                    <p className="text-3xl font-black">{student.studyHours}</p>
                                                    <Progress value={(student.studyHours / 60) * 100} className="mt-2 h-2" />
                                                </div>

                                                <div className="p-4 rounded-xl bg-muted/50 border-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Target className="h-5 w-5 text-primary" />
                                                        <p className="text-sm font-bold text-muted-foreground">Completion Rate</p>
                                                    </div>
                                                    <p className="text-3xl font-black text-green-500">{student.completionRate}%</p>
                                                    <Progress value={student.completionRate} className="mt-2 h-2" />
                                                </div>
                                            </div>

                                            {/* Issues */}
                                            <div className="p-4 rounded-xl bg-red-500/5 border-2 border-red-500/20">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <AlertTriangle className="h-5 w-5 text-red-500" />
                                                    <p className="font-bold text-red-600">Identified Issues</p>
                                                </div>
                                                <div className="space-y-2">
                                                    {student.issues.map((issue, i) => (
                                                        <div key={i} className="flex items-center gap-2">
                                                            <div className="h-2 w-2 rounded-full bg-red-500" />
                                                            <p className="text-sm font-bold">{issue}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Enrolled Courses */}
                                            <div>
                                                <div className="flex items-center gap-2 mb-3">
                                                    <BookOpen className="h-5 w-5 text-primary" />
                                                    <p className="font-bold">Enrolled Courses ({student.courses.length})</p>
                                                </div>
                                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {student.courses.map((course, i) => (
                                                        <div key={i} className="p-3 rounded-xl bg-muted/50 border">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <p className="font-bold text-sm">{course.name}</p>
                                                                <Badge className={`${getDifficultyColor(course.difficulty)} border-none text-xs`}>
                                                                    {course.difficulty}
                                                                </Badge>
                                                            </div>
                                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                                <Clock className="h-3 w-3" />
                                                                <span>{course.hours}h/week</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Recommendations */}
                                            <div className="p-4 rounded-xl bg-blue-500/5 border-2 border-blue-500/20">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Zap className="h-5 w-5 text-blue-500" />
                                                    <p className="font-bold text-blue-600">AI Recommendations</p>
                                                </div>
                                                <ul className="space-y-2 text-sm">
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                                        <span>Consider dropping one hard course to balance workload</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                                        <span>Schedule advising meeting to discuss course load</span>
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                                        <span>Monitor completion rate over next 2 weeks</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))
                        )}
                    </TabsContent>
                </Tabs>
            </motion.div>
        </div>
    )
}
