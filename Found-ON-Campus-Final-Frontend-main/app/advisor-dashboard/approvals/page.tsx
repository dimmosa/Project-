"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import {
    UserCheck,
    Search,
    CheckCircle2,
    XCircle,
    Eye,
    Mail,
    GraduationCap,
    Calendar,
    Target,
    Briefcase,
    Trash2,
    Clock,
} from "lucide-react"

interface Student {
    id: string
    full_name: string
    email: string
    department: string
    status: "pending" | "approved" | "rejected"
    created_at: string
}

export default function ApprovalsPage() {
    const [students, setStudents] = useState<Student[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("pending")

    useEffect(() => {
        fetchStudents()
    }, [])

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/students`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
            const data = await response.json()
            if (response.ok) {
                setStudents(data)
            } else {
                toast.error("Failed to fetch students")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpdateStatus = async (studentId: string, name: string, status: "approved" | "rejected") => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/students/${studentId}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            })
            if (response.ok) {
                setStudents(students.map(s => s.id === studentId ? { ...s, status } : s))
                toast.success(`${name} has been ${status}!`)
                window.dispatchEvent(new Event("advisor-refresh-counts"))
            } else {
                toast.error(`Failed to ${status} student`)
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const handleDelete = async (studentId: string, name: string) => {
        if (!confirm(`Are you sure you want to delete ${name}'s account? This cannot be undone.`)) return

        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/students/${studentId}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            })
            if (response.ok) {
                setStudents(students.filter(s => s.id !== studentId))
                toast.info(`${name}'s account has been deleted.`)
            } else {
                toast.error("Failed to delete student")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const filteredStudents = students.filter(student =>
        (student.status === activeTab) &&
        (student.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            student.email.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">Loading requests...</div>
    }

    return (
        <div className="p-2 lg:p-4 space-y-8 mx-auto ">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
            >
                {/* Hub Header */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-orange-500/15 via-amber-500/10 to-yellow-500/15 p-10 border-2 border-orange-500/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[45%] h-full bg-orange-500/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                                <UserCheck className="h-10 w-10 text-orange-500" />
                            </div>
                            <div>
                                <h1 className="text-2xl lg:text-3xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                    Verification Hub
                                </h1>
                                <p className="text-muted-foreground font-medium">Strategic student registration management</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <Badge className="bg-orange-500 text-white border-none text-base px-6 py-2 rounded-full font-black shadow-lg">
                                {students.filter(s => s.status === 'pending').length} Pending
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Main Content Tabs */}
                <Tabs defaultValue="pending" className="space-y-8" onValueChange={setActiveTab}>
                    <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
                        <TabsList className="bg-muted/30 p-1 rounded-2xl border-2 border-muted h-14">
                            <TabsTrigger value="pending" className="rounded-xl px-8 font-bold data-[state=active]:bg-orange-500 data-[state=active]:text-white">Pending</TabsTrigger>
                            <TabsTrigger value="approved" className="rounded-xl px-8 font-bold data-[state=active]:bg-green-500 data-[state=active]:text-white">Approved</TabsTrigger>
                            <TabsTrigger value="rejected" className="rounded-xl px-8 font-bold data-[state=active]:bg-red-500 data-[state=active]:text-white">Rejected</TabsTrigger>
                        </TabsList>

                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                placeholder="Search identity..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-12 h-14 text-base rounded-2xl border-2 shadow-sm"
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <TabsContent value={activeTab} className="space-y-6">
                            <div className="grid gap-6">
                                {filteredStudents.length === 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="py-20 text-center border-2 border-dashed rounded-[3rem] border-muted"
                                    >
                                        <Clock className="h-16 w-16 mx-auto mb-4 text-muted opacity-20" />
                                        <p className="text-xl font-black text-muted uppercase tracking-tighter">
                                            Infrastructure Empty
                                        </p>
                                        <p className="text-sm text-muted-foreground font-medium mt-2">
                                            No student records found in this sector
                                        </p>
                                    </motion.div>
                                ) : (
                                    filteredStudents.map((student, index) => (
                                        <motion.div
                                            key={student.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <Card className="border-2 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-[2.5rem] overflow-hidden group bg-card/40 backdrop-blur-sm">
                                                <CardContent className="p-8">
                                                    <div className="flex flex-col lg:flex-row items-center gap-8">
                                                        <Avatar className="h-20 w-20 border-4 border-primary/20 shadow-xl">
                                                            <AvatarFallback className="text-2xl font-black bg-gradient-to-br from-primary to-secondary text-white">
                                                                {student.full_name.split(' ').map(n => n[0]).join('')}
                                                            </AvatarFallback>
                                                        </Avatar>

                                                        <div className="flex-1 text-center lg:text-left">
                                                            <h3 className="text-2xl font-black tracking-tight mb-2">{student.full_name}</h3>
                                                            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-4 text-sm font-medium text-muted-foreground">
                                                                <div className="flex items-center gap-2">
                                                                    <Mail className="h-4 w-4 text-primary" />
                                                                    <span>{student.email}</span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Calendar className="h-4 w-4 text-primary" />
                                                                    <span>{new Date(student.created_at).toLocaleDateString()}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-wrap gap-4 lg:ml-auto">
                                                            {student.status === "pending" && (
                                                                <>
                                                                    <Button
                                                                        onClick={() => handleUpdateStatus(student.id, student.full_name, "approved")}
                                                                        className="h-12 px-6 rounded-xl bg-green-500 hover:bg-green-600 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-green-500/20"
                                                                    >
                                                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                                                        Approve
                                                                    </Button>
                                                                    <Button
                                                                        variant="destructive"
                                                                        onClick={() => handleUpdateStatus(student.id, student.full_name, "rejected")}
                                                                        className="h-12 px-6 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-red-500/20"
                                                                    >
                                                                        <XCircle className="mr-2 h-4 w-4" />
                                                                        Reject
                                                                    </Button>
                                                                </>
                                                            )}
                                                            {(student.status === "approved" || student.status === "rejected") && (
                                                                <Button
                                                                    variant="ghost"
                                                                    onClick={() => handleDelete(student.id, student.full_name)}
                                                                    className="h-12 w-12 rounded-xl text-destructive hover:bg-destructive/10 border-2 border-transparent hover:border-destructive/20"
                                                                >
                                                                    <Trash2 className="h-5 w-5" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </TabsContent>
                    </AnimatePresence>
                </Tabs>
            </motion.div>
        </div>
    )
}
