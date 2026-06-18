"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Calendar as CalendarIcon,
    Clock,
    Plus,
    Trash2,
    LayoutGrid,
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Label } from "@/components/ui/label"

interface ScheduleItem {
    id: string | number
    title: string
    day: string
    startTime: string
    endTime: string
    type: "class" | "meeting" | "office-hours" | "advisor-meeting"
    readOnly?: boolean
    studentName?: string | null
}

type ScheduleForm = {
    title: string
    day: string
    startTime: string
    endTime: string
    type: "class" | "meeting" | "office-hours"
}

const defaultForm = (): ScheduleForm => ({
    title: "",
    day: "Monday",
    startTime: "09:00",
    endTime: "10:00",
    type: "class",
})

function mapScheduleRow(item: any): ScheduleItem {
    return {
        ...item,
        id: item.id,
        startTime: item.startTime || item.start_time || "",
        endTime: item.endTime || item.end_time || "",
    }
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export default function SchedulePage() {
    const [schedule, setSchedule] = useState<ScheduleItem[]>([])
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | number | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSavingEdit, setIsSavingEdit] = useState(false)
    const [newItem, setNewItem] = useState<ScheduleForm>(defaultForm())
    const [editItem, setEditItem] = useState<ScheduleForm>(defaultForm())

    useEffect(() => {
        fetchSchedule()
    }, [])

    const fetchSchedule = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/schedule`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })
            const data = await response.json()
            if (response.ok) {
                setSchedule(data.map(mapScheduleRow))
            } else {
                toast.error("Failed to fetch schedule")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddItem = async () => {
        if (!newItem.title) {
            toast.error("Please enter a title")
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/schedule`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: newItem.title,
                    day: newItem.day,
                    startTime: newItem.startTime,
                    endTime: newItem.endTime,
                    type: newItem.type
                })
            })
            const data = await response.json()
            if (response.ok) {
                setSchedule([...schedule, mapScheduleRow(data)])
                setIsAddModalOpen(false)
                setNewItem(defaultForm())
                toast.success("Schedule item added")
            } else {
                toast.error(data.message || "Failed to add schedule item")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const openEditModal = (item: ScheduleItem) => {
        if (item.readOnly || String(item.id).startsWith("m-")) {
            toast.message("Chat meeting", {
                description: "Update or cancel this meeting from advisor chat with the student.",
            })
            return
        }
        setEditingId(item.id)
        setEditItem({
            title: item.title,
            day: item.day,
            startTime: item.startTime,
            endTime: item.endTime,
            type: item.type as ScheduleForm["type"],
        })
        setIsEditModalOpen(true)
    }

    const handleUpdateItem = async () => {
        if (editingId == null) return
        if (!editItem.title.trim()) {
            toast.error("Please enter a title")
            return
        }
        setIsSavingEdit(true)
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/schedule/${editingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        title: editItem.title.trim(),
                        day: editItem.day,
                        startTime: editItem.startTime,
                        endTime: editItem.endTime,
                        type: editItem.type,
                    }),
                }
            )
            const data = await response.json()
            if (response.ok) {
                const updated = mapScheduleRow(data)
                setSchedule((prev) =>
                    prev.map((row) => (String(row.id) === String(editingId) ? updated : row))
                )
                setIsEditModalOpen(false)
                setEditingId(null)
                toast.success("Schedule updated")
            } else {
                toast.error(data.message || "Failed to update schedule")
            }
        } catch {
            toast.error("Error connecting to server")
        } finally {
            setIsSavingEdit(false)
        }
    }

    const handleDeleteItem = async (id: string | number) => {
        if (String(id).startsWith("m-")) {
            toast.message("Chat meeting", {
                description: "Remove or reschedule this slot from advisor chat — it is not part of your recurring schedule.",
            })
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/schedule/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })
            if (response.ok) {
                setSchedule(schedule.filter(item => String(item.id) !== String(id)))
                if (editingId != null && String(editingId) === String(id)) {
                    setIsEditModalOpen(false)
                    setEditingId(null)
                }
                toast.info("Schedule item removed")
            } else {
                toast.error("Failed to delete schedule item")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case "class": return "bg-blue-500/10 text-blue-600 border-blue-500/20"
            case "meeting": return "bg-purple-500/10 text-purple-600 border-purple-500/20"
            case "office-hours": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
            case "advisor-meeting": return "bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30"
            default: return "bg-muted text-muted-foreground"
        }
    }

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">Loading schedule...</div>
    }

    return (
        <div className="p-2 lg:p-4 space-y-8 mx-auto overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
            >
                {/* Bird's-Eye Hub Header */}
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/15 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[45%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                                <CalendarIcon className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                        Strategic Academic Calendar
                                    </h1>
                                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 tracking-widest uppercase text-[9px] font-black">Semester Timeline (Weekly)</Badge>
                                </div>
                                <p className="text-muted-foreground font-medium">Manage your lectures, meetings, and advisor availability. These slots repeat weekly.</p>
                            </div>
                        </div>
                        <Button
                            className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                            onClick={() => setIsAddModalOpen(true)}
                        >
                            <Plus className="mr-2 h-5 w-5" />
                            Synchronize Schedule
                        </Button>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6">
                    {DAYS.map((day) => {
                        const daySchedule = schedule
                            .filter(item => item.day === day)
                            .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""))
                        
                        return (
                            <Card key={day} className="border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/40 backdrop-blur-sm flex flex-col h-[650px]">
                                <CardHeader className="border-b border-border/40 py-6 bg-muted/30">
                                    <CardTitle className="text-xl font-black text-center uppercase tracking-tighter">{day}</CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4 flex-1 overflow-y-auto relative scrollbar-hide">
                                    <AnimatePresence mode="popLayout">
                                        {daySchedule.map((item) => (
                                            <motion.div
                                                    key={item.id}
                                                    role="button"
                                                    tabIndex={0}
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    onClick={() => openEditModal(item)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter" || e.key === " ") {
                                                            e.preventDefault()
                                                            openEditModal(item)
                                                        }
                                                    }}
                                                    className={`p-5 rounded-[2rem] border-2 group relative transition-all hover:shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${getTypeColor(item.type)}`}
                                                >
                                                    {!item.readOnly && !String(item.id).startsWith("m-") ? (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleDeleteItem(item.id)
                                                        }}
                                                        className="absolute -top-2 -right-2 p-2 rounded-full bg-white text-red-500 shadow-xl opacity-0 group-hover:opacity-100 transition-all border border-red-100 hover:scale-110 active:scale-95 z-10"
                                                        aria-label="Remove schedule item"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </button>
                                                    ) : null}
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Clock className="h-3 w-3 opacity-60" />
                                                    <p className="text-[10px] font-black uppercase opacity-60">{item.startTime} - {item.endTime}</p>
                                                </div>
                                                <h4 className="font-black text-sm leading-tight mb-1 tracking-tight">{item.title}</h4>
                                                {item.studentName ? (
                                                    <p className="text-[10px] font-bold opacity-70 mb-2">With {item.studentName}</p>
                                                ) : null}
                                                <div className="flex items-center justify-between">
                                                    <Badge variant="outline" className="text-[9px] uppercase font-black border-current/20 px-3 py-0.5 rounded-full">
                                                        {item.type === "advisor-meeting" ? "chat meeting" : item.type}
                                                    </Badge>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                    
                                    {daySchedule.length === 0 && (
                                        <div className="h-full flex flex-col items-center justify-center opacity-10 py-20">
                                            <LayoutGrid className="h-16 w-16 mb-4" />
                                            <p className="text-xs font-black uppercase tracking-widest text-center">Infrastructure<br />Available</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </motion.div>

            {/* Add Schedule Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-md rounded-[2.5rem] border-2 shadow-3xl bg-background/95 backdrop-blur-xl p-10">
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-black tracking-tighter">Add to Schedule</DialogTitle>
                        <DialogDescription className="text-base font-medium text-muted-foreground">
                            Allocate a new academic or strategic slot
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-6">
                        <div className="space-y-3">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Activity Title</Label>
                            <Input
                                placeholder="e.g. Advanced AI Lecture"
                                className="h-14 text-base rounded-2xl border-2"
                                value={newItem.title}
                                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Day</Label>
                                <select
                                    className="w-full h-14 rounded-2xl bg-muted/30 border-2 px-4 focus:outline-none focus:border-primary transition-all font-bold text-sm"
                                    value={newItem.day}
                                    onChange={(e) => setNewItem({ ...newItem, day: e.target.value })}
                                >
                                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Type</Label>
                                <select
                                    className="w-full h-14 rounded-2xl bg-muted/30 border-2 px-4 focus:outline-none focus:border-primary transition-all font-bold text-sm"
                                    value={newItem.type}
                                    onChange={(e) => setNewItem({ ...newItem, type: e.target.value as any })}
                                >
                                    <option value="class">Lecture / Class</option>
                                    <option value="meeting">Faculty Meeting</option>
                                    <option value="office-hours">Office Hours Slot</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Start Time</Label>
                                <Input
                                    type="time"
                                    className="h-14 text-base rounded-2xl border-2"
                                    value={newItem.startTime}
                                    onChange={(e) => setNewItem({ ...newItem, startTime: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">End Time</Label>
                                <Input
                                    type="time"
                                    className="h-14 text-base rounded-2xl border-2"
                                    value={newItem.endTime}
                                    onChange={(e) => setNewItem({ ...newItem, endTime: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-4 flex-col sm:flex-row">
                        <Button variant="ghost" onClick={() => setIsAddModalOpen(false)} className="rounded-2xl h-14 px-8 font-bold">
                            Abort
                        </Button>
                        <Button 
                            className="rounded-2xl h-14 flex-1 bg-primary text-white font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all" 
                            onClick={handleAddItem}
                        >
                            Finalize Slot
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Schedule Modal */}
            <Dialog
                open={isEditModalOpen}
                onOpenChange={(open) => {
                    setIsEditModalOpen(open)
                    if (!open) setEditingId(null)
                }}
            >
                <DialogContent className="max-w-md rounded-[2.5rem] border-2 shadow-3xl bg-background/95 backdrop-blur-xl p-10">
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-black tracking-tighter">Edit schedule</DialogTitle>
                        <DialogDescription className="text-base font-medium text-muted-foreground">
                            Update this slot and save — changes apply immediately
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-6">
                        <div className="space-y-3">
                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Activity Title</Label>
                            <Input
                                placeholder="e.g. Advanced AI Lecture"
                                className="h-14 text-base rounded-2xl border-2"
                                value={editItem.title}
                                onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Day</Label>
                                <select
                                    className="w-full h-14 rounded-2xl bg-muted/30 border-2 px-4 focus:outline-none focus:border-primary transition-all font-bold text-sm"
                                    value={editItem.day}
                                    onChange={(e) => setEditItem({ ...editItem, day: e.target.value })}
                                >
                                    {DAYS.map((d) => (
                                        <option key={d} value={d}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Type</Label>
                                <select
                                    className="w-full h-14 rounded-2xl bg-muted/30 border-2 px-4 focus:outline-none focus:border-primary transition-all font-bold text-sm"
                                    value={editItem.type}
                                    onChange={(e) =>
                                        setEditItem({ ...editItem, type: e.target.value as ScheduleForm["type"] })
                                    }
                                >
                                    <option value="class">Lecture / Class</option>
                                    <option value="meeting">Faculty Meeting</option>
                                    <option value="office-hours">Office Hours Slot</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Start Time</Label>
                                <Input
                                    type="time"
                                    className="h-14 text-base rounded-2xl border-2"
                                    value={editItem.startTime}
                                    onChange={(e) => setEditItem({ ...editItem, startTime: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">End Time</Label>
                                <Input
                                    type="time"
                                    className="h-14 text-base rounded-2xl border-2"
                                    value={editItem.endTime}
                                    onChange={(e) => setEditItem({ ...editItem, endTime: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-4 flex-col sm:flex-row">
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setIsEditModalOpen(false)
                                setEditingId(null)
                            }}
                            className="rounded-2xl h-14 px-8 font-bold"
                        >
                            Cancel
                        </Button>
                        <Button
                            className="rounded-2xl h-14 flex-1 bg-primary text-white font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all"
                            onClick={handleUpdateItem}
                            disabled={isSavingEdit}
                        >
                            {isSavingEdit ? "Saving…" : "Save changes"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
