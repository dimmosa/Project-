"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { format } from "date-fns"
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Search,
    Filter,
    MessageSquare,
    User,
    Mail,
    ChevronRight,
    Loader2,
    Zap,
    History,
} from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface Ticket {
    id: string
    user_id: number
    title: string
    priority: string
    description: string
    status: string
    created_at: string
    student_name: string
    student_email: string
}

export default function AdvisorReportsPage() {
    const [tickets, setTickets] = useState<Ticket[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [isUpdating, setIsUpdating] = useState<string | null>(null)

    useEffect(() => {
        fetchDepartmentTickets()
    }, [])

    const fetchDepartmentTickets = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/help/department`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
            const data = await response.json()
            if (response.ok) {
                setTickets(data)
            } else {
                toast.error(data.message || "Failed to fetch reports")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpdateStatus = async (ticketId: string, newStatus: string) => {
        setIsUpdating(ticketId)
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/help/${ticketId}/status`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status: newStatus })
            })

            if (response.ok) {
                setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: newStatus } : t))
                toast.success(`Report marked as ${newStatus}`)
                window.dispatchEvent(new Event("advisor-refresh-counts"))
            } else {
                toast.error("Failed to update status")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsUpdating(null)
        }
    }

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = 
            ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.description.toLowerCase().includes(searchQuery.toLowerCase())
        
        const matchesStatus = statusFilter === "all" || ticket.status === statusFilter
        
        return matchesSearch && matchesStatus
    })

    return (
        <div className="p-4 lg:p-8 space-y-10 max-w-[1600px] mx-auto">
            {/* Header Section */}
            <div className="relative overflow-hidden rounded-[3.5rem] bg-gradient-to-br from-orange-500/10 via-background to-red-500/15 p-12 lg:p-16 border-2 border-orange-500/10 shadow-2xl">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-gradient-to-l from-orange-500/20 to-transparent rounded-full blur-[120px] pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                    <div className="space-y-6 max-w-2xl">
                        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 shadow-lg mb-4">
                            <AlertCircle className="h-5 w-5 text-orange-600 animate-pulse" />
                            <span className="text-xs font-black uppercase tracking-widest text-orange-600">Departmental Support</span>
                        </div>
                        <h1 className="text-xl lg:text-2xl font-black tracking-tighter leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
                            Student <span className="text-orange-600 italic">Reports</span>
                        </h1>
                        <p className="text-lg lg:text-xl font-medium text-muted-foreground/80 leading-relaxed max-w-xl">
                            Review and resolve technical issues or academic concerns reported by students in your department.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
                         <Card className="bg-white/40 backdrop-blur-md border-2 border-orange-500/10 p-6 rounded-[2rem] shadow-xl flex items-center gap-6">
                            <div className="h-16 w-16 rounded-2xl bg-orange-600 flex items-center justify-center shadow-lg">
                                <History className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <p className="text-3xl font-black tracking-tighter">{tickets.filter(t => t.status === 'pending').length}</p>
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Pending Reports</p>
                            </div>
                         </Card>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-4">
                <div className="flex items-center gap-4 bg-muted/30 p-2 rounded-[2rem] border-2 border-white/10 backdrop-blur-md">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="h-14 w-[200px] rounded-2xl bg-background border-none font-bold px-6 shadow-sm">
                            <Filter className="h-4 w-4 mr-2 opacity-40" />
                            <SelectValue placeholder="Filter Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl">
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="resolved">Resolved</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="relative w-full lg:w-[450px]">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search by student, title, or content..."
                        className="h-16 pl-14 pr-6 rounded-3xl bg-card border-2 border-orange-500/5 shadow-lg font-bold"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Reports Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-6">
                    <Loader2 className="h-12 w-12 animate-spin text-orange-600" />
                    <p className="text-lg font-bold text-muted-foreground animate-pulse uppercase tracking-widest">Loading department reports...</p>
                </div>
            ) : filteredTickets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredTickets.map((ticket, idx) => (
                            <motion.div
                                key={ticket.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Card className="h-full overflow-hidden rounded-[2.5rem] border-2 border-orange-500/5 hover:border-orange-500/20 shadow-xl transition-all hover:shadow-2xl bg-card/60 backdrop-blur-md">
                                    <div className="p-8 space-y-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="space-y-1">
                                                <Badge className={`
                                                    px-4 py-1.5 rounded-full border-none font-black text-[10px] uppercase tracking-widest shadow-lg mb-2
                                                    ${ticket.priority === 'high' ? 'bg-red-500 text-white' : 
                                                      ticket.priority === 'regular' ? 'bg-amber-500 text-white' : 
                                                      'bg-blue-500 text-white'}
                                                `}>
                                                    {ticket.priority} Priority
                                                </Badge>
                                                <h3 className="text-xl font-black tracking-tight leading-tight line-clamp-1">{ticket.title}</h3>
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Clock className="h-4 w-4" />
                                                    <span className="text-[11px] font-bold uppercase tracking-tighter">
                                                        Submitted {format(new Date(ticket.created_at), "MMM dd, yyyy 'at' hh:mm a")}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="shrink-0">
                                                <Badge className={`
                                                    px-5 py-2 rounded-xl border-none font-black text-xs uppercase tracking-widest shadow-xl
                                                    ${ticket.status === 'resolved' ? 'bg-emerald-500 text-white' : 
                                                      ticket.status === 'in_progress' ? 'bg-amber-500 text-white' : 
                                                      'bg-orange-600 text-white'}
                                                `}>
                                                    {ticket.status}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-[1.5rem] bg-muted/40 border-2 border-white/10 relative">
                                            <p className="text-sm font-medium leading-relaxed italic opacity-70">
                                                "{ticket.description}"
                                            </p>
                                        </div>

                                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6 pt-4 border-t border-orange-500/5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-full bg-orange-600/10 flex items-center justify-center border border-orange-600/20">
                                                    <User className="h-6 w-6 text-orange-600" />
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-sm font-black tracking-tight">{ticket.student_name}</p>
                                                    <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest flex items-center gap-1">
                                                        <Mail className="h-3 w-3" />
                                                        {ticket.student_email}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {ticket.status !== 'resolved' && (
                                                    <>
                                                        {ticket.status === 'pending' && (
                                                            <Button
                                                                onClick={() => handleUpdateStatus(ticket.id, 'in_progress')}
                                                                disabled={isUpdating === ticket.id}
                                                                variant="outline"
                                                                className="h-12 rounded-xl border-2 border-amber-500/20 text-amber-600 font-bold hover:bg-amber-500/5"
                                                            >
                                                                {isUpdating === ticket.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                                                                Start Work
                                                            </Button>
                                                        )}
                                                        <Button
                                                            onClick={() => handleUpdateStatus(ticket.id, 'resolved')}
                                                            disabled={isUpdating === ticket.id}
                                                            className="h-12 px-6 rounded-xl bg-emerald-500 text-white font-black uppercase text-xs tracking-widest shadow-lg hover:bg-emerald-600 hover:scale-105 transition-all"
                                                        >
                                                            {isUpdating === ticket.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                                                            Mark Done
                                                        </Button>
                                                    </>
                                                )}
                                                {ticket.status === 'resolved' && (
                                                    <div className="flex items-center gap-2 text-emerald-500 font-black uppercase text-[10px] tracking-widest">
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        Completed
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-32 text-center space-y-6 bg-card/40 backdrop-blur-md rounded-[3.5rem] border-2 border-dashed border-orange-500/10">
                    <div className="relative">
                        <div className="absolute inset-0 bg-orange-500/20 blur-[60px] rounded-full" />
                        <div className="relative bg-white p-8 rounded-[3rem] shadow-2xl">
                            <CheckCircle2 className="h-16 w-16 text-emerald-500 opacity-40" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-3xl font-black tracking-tighter">All Caught Up!</h3>
                        <p className="text-lg font-medium text-muted-foreground/60 max-w-sm mx-auto leading-relaxed">
                            There are no reports matching your current filters. Great job managing your department!
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                        className="h-14 px-8 rounded-2xl border-2 border-orange-500/10 font-black uppercase text-xs tracking-[0.2em] hover:bg-orange-500/5 transition-all"
                    >
                        Reset Filters
                    </Button>
                </div>
            )}
        </div>
    )
}
