"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import {
    Eye,
    GraduationCap,
    Clock,
    BookOpen,
    Calendar,
    Check,
    X,
    FileText,
    MessageSquare,
    Send,
    Users,
    Search,
    Mail,
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

interface Student {
    id: string
    name: string
    email: string
    avatar: string
    major: string
    year: string
    lastActive: string
    meetingStatus: "none" | "pending" | "scheduled" | "completed"
    meetingTime?: string
    meetingAgenda?: string
    meetingTopic?: string
}

const MOCK_STUDENTS: Student[] = [
    {
        id: "1",
        name: "John Smith",
        email: "john.s@university.edu",
        avatar: "https://i.pravatar.cc/150?img=4",
        major: "Computer Science",
        year: "Junior",
        lastActive: "2 hours ago",
        meetingStatus: "pending",
        meetingTopic: "Course Substitution",
        meetingAgenda: "I want to discuss substituting CS-402 with Math-301 for my electives. I've already cleared the prerequisites.",
    },
    {
        id: "2",
        name: "Lisa Anderson",
        email: "lisa.a@university.edu",
        avatar: "https://i.pravatar.cc/150?img=5",
        major: "Information Systems",
        year: "Sophomore",
        lastActive: "1 hour ago",
        meetingStatus: "scheduled",
        meetingTime: "Today at 2:30 PM",
        meetingTopic: "Internship Credits",
        meetingAgenda: "Need to know the process for registering my summer internship for course credit.",
    },
    {
        id: "3",
        name: "Alex Turner",
        email: "alex.t@university.edu",
        avatar: "https://i.pravatar.cc/150?img=6",
        major: "Computer Science",
        year: "Senior",
        lastActive: "30 min ago",
        meetingStatus: "completed",
        meetingTime: "Yesterday at 11:00 AM",
        meetingTopic: "Graduation Audit",
        meetingAgenda: "Final review of my degree requirements to ensure everything is on track for May graduation.",
    },
    {
        id: "4",
        name: "Maria Garcia",
        email: "maria.g@university.edu",
        avatar: "https://i.pravatar.cc/150?img=7",
        major: "Computer Science",
        year: "Freshman",
        lastActive: "5 min ago",
        meetingStatus: "none",
    },
]

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS)
    const [searchQuery, setSearchQuery] = useState("")
    const [filterMajor, setFilterMajor] = useState("all")
    const [filterYear, setFilterYear] = useState("all")
    const [filterStatus, setFilterStatus] = useState("all")

    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
    const [showMeetingModal, setShowMeetingModal] = useState(false)
    const [meetingDate, setMeetingDate] = useState("")
    const [meetingTime, setMeetingTime] = useState("")
    const [advisorComment, setAdvisorComment] = useState("")

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            student.email.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesMajor = filterMajor === "all" || student.major === filterMajor
        const matchesYear = filterYear === "all" || student.year === filterYear
        const matchesStatus = filterStatus === "all" || student.meetingStatus === filterStatus

        return matchesSearch && matchesMajor && matchesYear && matchesStatus
    })

    const handleApproveMeeting = () => {
        if (!selectedStudent || !meetingDate || !meetingTime) {
            toast.error("Please select date and time")
            return
        }

        setStudents(prev => prev.map(s =>
            s.id === selectedStudent.id
                ? { ...s, meetingStatus: "scheduled", meetingTime: `${meetingDate} at ${meetingTime}` }
                : s
        ))

        toast.success("Meeting Approved", {
            description: `Notification sent to ${selectedStudent.name}.`
        })
        setShowMeetingModal(false)
        resetModal()
    }

    const resetModal = () => {
        setSelectedStudent(null)
        setMeetingDate("")
        setMeetingTime("")
        setAdvisorComment("")
    }

    return (
        <div className="p-2 lg:p-4 space-y-6 mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-500/15 via-cyan-500/10 to-teal-500/15 p-8 border-2 border-blue-500/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[40%] h-full bg-blue-500/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-xl">
                                <Users className="h-8 w-8 text-blue-500" />
                            </div>
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                    Advising Hub
                                </h1>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Manage your students and academic appointments
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="text-center">
                                <p className="text-3xl font-black text-blue-500">{students.length}</p>
                                <p className="text-xs font-bold uppercase text-muted-foreground">Total Students</p>
                            </div>
                            <div className="text-center">
                                <p className="text-3xl font-black text-orange-500">
                                    {students.filter(s => s.meetingStatus === "pending").length}
                                </p>
                                <p className="text-xs font-bold uppercase text-muted-foreground">Pending Requests</p>
                            </div>
                            <div className="text-center">
                                <p className="text-3xl font-black text-blue-500">
                                    {students.filter(s => s.meetingStatus === "scheduled").length}
                                </p>
                                <p className="text-xs font-bold uppercase text-muted-foreground">Upcoming</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <Card className="border-2 shadow-lg">
                    <CardContent className="p-4">
                        <div className="grid md:grid-cols-4 gap-4">
                            <div className="relative md:col-span-2">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input
                                    placeholder="Search students..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 h-12"
                                />
                            </div>
                            <Select value={filterMajor} onValueChange={setFilterMajor}>
                                <SelectTrigger className="h-12">
                                    <SelectValue placeholder="Major" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Majors</SelectItem>
                                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                                    <SelectItem value="Information Systems">Information Systems</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={filterYear} onValueChange={setFilterYear}>
                                <SelectTrigger className="h-12">
                                    <SelectValue placeholder="Year" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Years</SelectItem>
                                    <SelectItem value="Freshman">Freshman</SelectItem>
                                    <SelectItem value="Sophomore">Sophomore</SelectItem>
                                    <SelectItem value="Junior">Junior</SelectItem>
                                    <SelectItem value="Senior">Senior</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button
                                variant={filterStatus === "all" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("all")}
                            >
                                All Requests
                            </Button>
                            <Button
                                variant={filterStatus === "pending" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("pending")}
                                className={filterStatus === "pending" ? "bg-orange-500 hover:bg-orange-600" : ""}
                            >
                                Pending
                            </Button>
                            <Button
                                variant={filterStatus === "scheduled" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("scheduled")}
                                className={filterStatus === "scheduled" ? "bg-blue-500 hover:bg-blue-600" : ""}
                            >
                                Scheduled
                            </Button>
                            <Button
                                variant={filterStatus === "completed" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setFilterStatus("completed")}
                                className={filterStatus === "completed" ? "bg-green-500 hover:bg-green-600" : ""}
                            >
                                Completed
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Students Grid */}
                <div className="grid gap-4">
                    {filteredStudents.map((student, index) => {
                        return (
                            <motion.div
                                key={student.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="border-2 shadow-lg hover:shadow-xl transition-all duration-300 group">
                                    <CardContent className="p-6">
                                        <div className="flex flex-col lg:flex-row gap-6">
                                            {/* Student Info */}
                                            <div className="flex items-center gap-4 flex-1">
                                                <Avatar className="h-16 w-16 border-4 border-primary/20">
                                                    <AvatarImage src={student.avatar} />
                                                    <AvatarFallback className="text-lg font-black">
                                                        {student.name.split(' ').map(n => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-xl font-black mb-1">{student.name}</h3>
                                                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                                        <div className="flex items-center gap-1">
                                                            <Mail className="h-3 w-3" />
                                                            <span className="truncate">{student.email}</span>
                                                        </div>
                                                        <span>•</span>
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            <span>{student.lastActive}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        <Badge variant="outline" className="font-bold">
                                                            <GraduationCap className="h-3 w-3 mr-1" />
                                                            {student.major}
                                                        </Badge>
                                                        <Badge variant="outline" className="font-bold">{student.year}</Badge>
                                                        <Badge variant="outline" className={`font-bold ${student.meetingStatus === "pending" ? "border-orange-500 text-orange-500 bg-orange-50" :
                                                            student.meetingStatus === "scheduled" ? "border-blue-500 text-blue-500 bg-blue-50" :
                                                                student.meetingStatus === "completed" ? "border-green-500 text-green-500 bg-green-50" :
                                                                    "border-muted text-muted-foreground"
                                                            }`}>
                                                            {student.meetingStatus.toUpperCase()}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Topic Info */}
                                            <div className="flex-1 lg:max-w-md hidden lg:block">
                                                {student.meetingTopic && (
                                                    <div className="p-3 rounded-xl bg-muted/30 border border-border/50">
                                                        <p className="text-[10px] font-black uppercase text-muted-foreground mb-1">Topic</p>
                                                        <p className="text-sm font-bold truncate">{student.meetingTopic}</p>
                                                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{student.meetingAgenda}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex lg:flex-col gap-2 justify-center min-w-[140px]">
                                                {student.meetingStatus === "pending" ? (
                                                    <>
                                                        <Button size="sm" className="gap-2 bg-green-500 hover:bg-green-600">
                                                            <Check className="h-4 w-4" />
                                                            Approve
                                                        </Button>
                                                        <Button size="sm" variant="outline" className="gap-2">
                                                            <Calendar className="h-4 w-4" />
                                                            Schedule
                                                        </Button>
                                                        <Button size="sm" variant="ghost" className="gap-2 text-red-500 hover:text-red-600 hover:bg-red-50">
                                                            <X className="h-4 w-4" />
                                                            Reject
                                                        </Button>
                                                    </>
                                                ) : student.meetingStatus === "scheduled" ? (
                                                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-center">
                                                        <p className="text-[10px] font-black uppercase text-blue-600 mb-1">Scheduled for</p>
                                                        <p className="text-sm font-bold text-blue-700">{student.meetingTime}</p>
                                                        <Button size="sm" variant="link" className="text-[10px] h-auto p-0 mt-2 text-blue-600">Reschedule</Button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <Link href={`/advisor-dashboard/messages?student=${student.id}`} className="w-full">
                                                            <Button size="sm" variant="outline" className="gap-2 w-full">
                                                                <MessageSquare className="h-4 w-4" />
                                                                Message
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            size="sm"
                                                            className="gap-2 w-full bg-primary"
                                                            onClick={() => {
                                                                setSelectedStudent(student)
                                                                setShowMeetingModal(true)
                                                            }}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                            View Info
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Meeting Approval Modal */}
                <Dialog open={showMeetingModal} onOpenChange={setShowMeetingModal}>
                    <DialogContent className="max-w-2xl rounded-[2rem] border-2">
                        <DialogHeader>
                            <DialogTitle className="text-3xl font-black tracking-tighter">Meeting Request Info</DialogTitle>
                            <DialogDescription className="text-lg font-medium">
                                Review student agenda and schedule the appointment
                            </DialogDescription>
                        </DialogHeader>

                        {selectedStudent && (
                            <div className="space-y-6 py-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border-2">
                                    <Avatar className="h-14 w-14 border-2 border-primary/20">
                                        <AvatarImage src={selectedStudent.avatar} />
                                        <AvatarFallback>{selectedStudent.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-black text-xl">{selectedStudent.name}</p>
                                        <p className="text-sm text-muted-foreground">{selectedStudent.email}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Meeting Topic</label>
                                        <div className="p-4 rounded-xl bg-primary/5 border-2 border-primary/10">
                                            <p className="font-bold text-primary">{selectedStudent.meetingTopic}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Student Agenda</label>
                                        <div className="p-4 rounded-xl bg-muted/20 border-2 text-sm leading-relaxed">
                                            {selectedStudent.meetingAgenda}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Select Date</label>
                                            <Input
                                                type="date"
                                                className="h-12 rounded-xl"
                                                value={meetingDate}
                                                onChange={(e) => setMeetingDate(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Select Time</label>
                                            <Input
                                                type="time"
                                                className="h-12 rounded-xl"
                                                value={meetingTime}
                                                onChange={(e) => setMeetingTime(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2 block">Advisor Comment</label>
                                        <Textarea
                                            placeholder="Write a message to the student regarding this meeting..."
                                            className="min-h-[100px] rounded-xl"
                                            value={advisorComment}
                                            onChange={(e) => setAdvisorComment(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="gap-2">
                            <Button variant="outline" onClick={() => setShowMeetingModal(false)} className="rounded-xl h-12 px-6">
                                Cancel
                            </Button>
                            <Button className="rounded-xl h-12 px-8 font-black uppercase shadow-lg shadow-primary/20" onClick={handleApproveMeeting}>
                                Approve & Notify Student
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {filteredStudents.length === 0 && (
                    <Card className="border-2">
                        <CardContent className="p-12 text-center">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <p className="text-lg font-bold text-muted-foreground">No students found</p>
                            <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters</p>
                        </CardContent>
                    </Card>
                )}
            </motion.div>
        </div>
    )
}
