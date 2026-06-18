"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Search,
    Plus,
    MapPin,
    Clock,
    Camera,
    User,
    Phone,
    Info,
    ChevronRight,
    Filter,
    CheckCircle2,
    AlertCircle,
    X,
    Zap,
    Sparkles,
    Trash2,
    Edit,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { format } from "date-fns"

// Types
type ItemType = "lost" | "found"

interface LFItem {
    id: string
    user_id?: number
    type: ItemType
    title: string
    category: string
    description: string
    location: string
    date: Date
    images: string[]
    contactInfo: string
    posterName: string
    status: "active" | "resolved"
}

export default function LostFoundPage() {
    const [items, setItems] = useState<LFItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [currentUser, setCurrentUser] = useState<any>(null)
    const [filter, setFilter] = useState<"all" | "lost" | "found">("all")
    const [selectedItem, setSelectedItem] = useState<LFItem | null>(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<LFItem | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [currentImgIndex, setCurrentImgIndex] = useState(0)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        type: "found" as ItemType,
        title: "",
        category: "Electronics",
        description: "",
        location: "",
        date: format(new Date(), "yyyy-MM-dd"),
        contactInfo: "",
        imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800",
    })

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user") || "{}")
        setCurrentUser(user)
        fetchItems()
    }, [])

    const fetchItems = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/lost-found`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
            const data = await response.json()
            if (response.ok) {
                setItems(data.map((item: any) => ({
                    ...item,
                    type: item.status.toLowerCase() as ItemType,
                    date: new Date(item.date),
                    images: [item.image_url || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800"],
                    posterName: item.reporter_name,
                    contactInfo: item.contact_info,
                    status: "active"
                })))
            } else {
                toast.error("Failed to fetch items")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setSelectedFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const token = localStorage.getItem("token")
            const dataToSend = new FormData()
            dataToSend.append("type", formData.type)
            dataToSend.append("status", formData.type) // In backend we use 'status' for Lost/Found
            dataToSend.append("title", formData.title)
            dataToSend.append("category", formData.category)
            dataToSend.append("description", formData.description)
            dataToSend.append("location", formData.location)
            dataToSend.append("date", formData.date)
            dataToSend.append("contactInfo", formData.contactInfo)
            if (selectedFile) {
                dataToSend.append("image", selectedFile)
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/lost-found`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: dataToSend
            })
            const data = await response.json()
            if (response.ok) {
                const newItem = {
                    ...data,
                    type: data.status.toLowerCase() as ItemType,
                    date: new Date(data.date),
                    images: [data.image_url || formData.imageUrl],
                    posterName: data.reporter_name,
                    contactInfo: data.contact_info,
                    status: "active"
                }
                setItems([newItem, ...items])
                setShowAddModal(false)
                resetForm()
                toast.success("Post Created Successfully")
            } else {
                toast.error(data.message || "Failed to create post")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleUpdateItem = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingItem) return
        setIsSubmitting(true)
        try {
            const token = localStorage.getItem("token")
            const dataToSend = new FormData()
            dataToSend.append("type", formData.type)
            dataToSend.append("status", formData.type)
            dataToSend.append("title", formData.title)
            dataToSend.append("category", formData.category)
            dataToSend.append("description", formData.description)
            dataToSend.append("location", formData.location)
            dataToSend.append("date", formData.date)
            dataToSend.append("contactInfo", formData.contactInfo)
            dataToSend.append("imageUrl", formData.imageUrl)
            if (selectedFile) {
                dataToSend.append("image", selectedFile)
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/lost-found/${editingItem.id}`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` },
                body: dataToSend
            })
            const data = await response.json()
            if (response.ok) {
                setItems(items.map(l => l.id === editingItem.id ? { 
                    ...data, 
                    type: data.status.toLowerCase() as ItemType,
                    date: new Date(data.date), 
                    images: [data.image_url || formData.imageUrl], 
                    posterName: data.reporter_name,
                    contactInfo: data.contact_info,
                    status: "active"
                } : l))
                setIsEditModalOpen(false)
                setEditingItem(null)
                resetForm()
                toast.success("Post updated!")
            } else {
                toast.error(data.message || "Failed to update")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDeleteItem = async (id: string) => {
        if (!confirm("Delete this post permanently?")) return
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/lost-found/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            })
            if (response.ok) {
                setItems(items.filter(l => l.id !== id))
                toast.info("Post removed")
            } else {
                toast.error("Failed to delete")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const openEditModal = (item: LFItem) => {
        setEditingItem(item)
        setFormData({
            type: item.type,
            title: item.title,
            category: item.category || "Electronics",
            description: item.description,
            location: item.location,
            date: format(item.date, "yyyy-MM-dd"),
            contactInfo: item.contactInfo,
            imageUrl: item.images[0],
        })
        setIsEditModalOpen(true)
    }

    const resetForm = () => {
        setFormData({
            type: "found",
            title: "",
            category: "Electronics",
            description: "",
            location: "",
            date: format(new Date(), "yyyy-MM-dd"),
            contactInfo: "",
            imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800",
        })
        setSelectedFile(null)
        setImagePreview(null)
    }

    const filteredItems = items.filter(item => {
        const matchesFilter = filter === "all" || item.type === filter
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesFilter && matchesSearch
    })

    return (
        <div className="p-4 lg:p-8 space-y-10 max-w-[1600px] mx-auto">
            {isLoading ? (
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : (
                <>
            {/* Dynamic HeaderSection */}
            <div className="relative overflow-hidden rounded-[3.5rem] bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/20 p-12 lg:p-16 border-2 border-primary/20 shadow-2xl">
                <div className="absolute top-0 right-0 w-[60%] h-full bg-gradient-to-l from-primary/10 to-transparent blur-[120px] pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                    <div className="space-y-6 max-w-2xl">
                        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 shadow-lg mb-4">
                            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                            <span className="text-xs font-black uppercase tracking-widest text-primary">Campus Community Center</span>
                        </div>
                        <h1 className="text-xl lg:text-2xl font-black tracking-tighter leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
                            Lost & <span className="text-primary italic">Found</span>
                        </h1>
                        <p className="text-lg lg:text-xl font-medium text-muted-foreground/80 leading-relaxed max-w-xl">
                            Retrieve what you've lost, return what you've found.
                            Join fellow students in building a helpful community.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
                        <Dialog open={showAddModal || isEditModalOpen} onOpenChange={(open) => {
                            if (!open) {
                                setShowAddModal(false)
                                setIsEditModalOpen(false)
                                setEditingItem(null)
                                resetForm()
                            }
                        }}>
                            <DialogTrigger asChild>
                                <Button onClick={() => { resetForm(); setShowAddModal(true); }} size="lg" className="h-16 px-10 rounded-2xl bg-foreground text-background font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:scale-105 transition-all">
                                    <Plus className="mr-3 h-5 w-5" />
                                    Create New Post
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[700px] h-[90vh] rounded-[3rem] border-2 shadow-2xl p-0 overflow-hidden flex flex-col">
                                <form onSubmit={isEditModalOpen ? handleUpdateItem : handleAddItem} className="flex-1 flex flex-col overflow-hidden">
                                    <div className="p-8 lg:p-10 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 border-b relative flex-shrink-0">
                                        <DialogTitle className="text-2xl lg:text-3xl font-black tracking-tight">
                                            {isEditModalOpen ? "Edit Post" : "Report Item"}
                                        </DialogTitle>
                                        <DialogDescription className="text-lg opacity-60 mt-2">Provide as much detail as possible to help the community.</DialogDescription>
                                        <Zap className="absolute top-10 right-10 h-10 w-10 text-primary opacity-20" />
                                    </div>
                                    <div className="flex-1 overflow-y-scroll custom-scrollbar p-10 space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Post Type</Label>
                                                <Select value={formData.type} onValueChange={(v: ItemType) => setFormData({ ...formData, type: v })}>
                                                    <SelectTrigger className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6">
                                                        <SelectValue placeholder="Type" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl">
                                                        <SelectItem value="lost">I Lost Something</SelectItem>
                                                        <SelectItem value="found">I Found Something</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-3">
                                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Item Title</Label>
                                                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Silver Ring, Blue Wallet" className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" required />
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Detailed Description</Label>
                                            <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the item, features, any unique marks..." className="min-h-[120px] rounded-[1.5rem] bg-muted/20 border-2 font-bold p-6" required />
                                        </div>

                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Location Info</Label>
                                                <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Where was it lost/found?" className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" required />
                                            </div>
                                            <div className="space-y-3">
                                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Approximate Date</Label>
                                                <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" required />
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Contact Information</Label>
                                            <Input value={formData.contactInfo} onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })} className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" required />
                                        </div>

                                        <div className="space-y-4">
                                            <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Item Image</Label>
                                            <div className="grid grid-cols-1 gap-4">
                                                <div 
                                                    onClick={() => document.getElementById("lf-image-upload")?.click()}
                                                    className="aspect-video rounded-[1.5rem] border-2 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center cursor-pointer hover:bg-primary/10 transition-all group overflow-hidden relative"
                                                >
                                                    {imagePreview || formData.imageUrl ? (
                                                        <>
                                                            <img src={imagePreview || formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                <Camera className="h-8 w-8 text-white" />
                                                                <span className="text-white font-bold ml-2">Change Image</span>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Camera className="h-8 w-8 text-primary/40 group-hover:text-primary transition-colors" />
                                                            <span className="text-[10px] font-black uppercase mt-2 opacity-30">Click to upload photo</span>
                                                        </>
                                                    )}
                                                </div>
                                                <input id="lf-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter className="p-8 lg:p-10 pt-0 flex-shrink-0">
                                        <Button type="submit" disabled={isSubmitting} className="w-full h-20 rounded-[1.5rem] bg-primary text-white font-black text-xl uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all">
                                            {isSubmitting ? "Processing..." : (isEditModalOpen ? "Update Post" : "Publish Record")}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            </div>

            {/* Control Bar */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-4">
                <Tabs value={filter} onValueChange={(v: any) => setFilter(v)} className="bg-muted/30 p-2 rounded-[2rem] border-2 border-white/10 backdrop-blur-md">
                    <TabsList className="bg-transparent h-16 gap-2 px-2">
                        {[
                            { value: "all", label: "All Items", icon: Grid2x2 },
                            { value: "lost", label: "Lost Items", icon: AlertCircle },
                            { value: "found", label: "Found Items", icon: CheckCircle2 },
                        ].map(t => (
                            <TabsTrigger
                                key={t.value}
                                value={t.value}
                                className="rounded-xl data-[state=active]:bg-foreground data-[state=active]:text-background h-full px-10 transition-all font-black uppercase text-[11px] tracking-widest shadow-none border-none gap-3"
                            >
                                <t.icon className="h-4 w-4" />
                                {t.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                <div className="relative w-full lg:w-[400px]">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search for items..."
                        className="h-16 pl-14 pr-6 rounded-3xl bg-card border-2 border-primary/5 shadow-lg font-bold"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Grid Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                <AnimatePresence mode="popLayout">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item, idx) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.4, delay: idx * 0.05 }}
                                onClick={() => setSelectedItem(item)}
                                className="group cursor-pointer"
                            >
                                <Card className="h-full overflow-hidden rounded-[2.5rem] border-2 border-primary/5 hover:border-primary/20 shadow-xl transition-all hover:shadow-2xl hover:-translate-y-2 bg-card/60 backdrop-blur-md">
                                    <div className="relative aspect-[4/3] overflow-hidden">
                                        <img
                                            src={item.images[0]}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                                        <div className="absolute top-4 left-4 flex gap-2 z-20">
                                            <Badge className={`px-4 py-1.5 rounded-full border-none font-black text-[10px] uppercase tracking-widest shadow-lg ${item.type === 'found' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                                                }`}>
                                                {item.type}
                                            </Badge>
                                        </div>

                                        {Number(item.user_id) === Number(currentUser?.id) && (
                                            <div className="absolute top-4 right-4 flex gap-2 z-20">
                                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md text-indigo-600 hover:bg-white shadow-md" onClick={(e) => { e.stopPropagation(); openEditModal(item); }}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-red-500/90 backdrop-blur-md text-white hover:bg-red-600 shadow-md" onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}

                                        <div className="absolute bottom-4 left-4 right-4">
                                            <div className="flex items-center gap-2 text-white/90">
                                                <Clock className="h-4 w-4" />
                                                <span className="text-[11px] font-black uppercase tracking-widest">{format(item.date, "MMM dd, yyyy")}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <CardContent className="p-8 space-y-4">
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-black tracking-tight group-hover:text-primary transition-colors truncate">
                                                {item.title}
                                            </h3>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                                                <p className="text-xs font-bold truncate tracking-tight">{item.location}</p>
                                            </div>
                                        </div>

                                        <p className="text-sm font-medium opacity-60 line-clamp-2 leading-relaxed italic">
                                            "{item.description}"
                                        </p>

                                        <div className="pt-4 flex items-center justify-between border-t border-primary/5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                                                    <User className="h-4 w-4 text-primary" />
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{item.posterName}</span>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="col-span-full flex flex-col items-center justify-center py-24 text-center space-y-6"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
                                <div className="relative bg-card/60 backdrop-blur-xl p-8 rounded-[3rem] border-2 border-primary/10 shadow-2xl">
                                    <Search className="h-16 w-16 text-primary opacity-40 animate-bounce" />
                                </div>
                                <Zap className="absolute -top-4 -right-4 h-8 w-8 text-primary opacity-20 rotate-12" />
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-3xl font-black tracking-tighter leading-tight">No Items Found</h3>
                                <p className="text-lg font-medium text-muted-foreground/60 max-w-sm mx-auto leading-relaxed">
                                    {searchQuery ? (
                                        <>We couldn't find any results for <span className="text-primary font-bold">"{searchQuery}"</span>. Try a different search term.</>
                                    ) : (
                                        <>There are currently no items in this category. Be the first to report something!</>
                                    )}
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => { setSearchQuery(""); setFilter("all"); }}
                                className="h-14 px-8 rounded-2xl border-2 border-primary/10 font-black uppercase text-xs tracking-[0.2em] hover:bg-primary/5 transition-all"
                            >
                                Reset Filters
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Item Detail Modal */}
            <Dialog open={!!selectedItem} onOpenChange={(open) => {
                if (!open) {
                    setSelectedItem(null)
                    setCurrentImgIndex(0)
                }
            }}>
                <DialogContent className="sm:max-w-[750px] h-[90vh] rounded-[3.5rem] border-2 shadow-2xl p-0 overflow-hidden bg-background flex flex-col">
                    {selectedItem && (
                        <div className="flex-1 overflow-y-scroll custom-scrollbar">
                            <div className="flex flex-col h-full">
                                {/* Image Hero Section - Interactive Slider */}
                                <div className="relative aspect-video group/slider">
                                    <div className="absolute inset-0 z-10">
                                        <AnimatePresence mode="wait">
                                            <motion.img
                                                key={currentImgIndex}
                                                src={selectedItem.images[currentImgIndex]}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="w-full h-full object-cover"
                                            />
                                        </AnimatePresence>
                                    </div>

                                    {/* Navigation Arrows */}
                                    {selectedItem.images.length > 1 && (
                                        <>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setCurrentImgIndex((prev) => (prev > 0 ? prev - 1 : selectedItem.images.length - 1))
                                                }}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/30 text-white backdrop-blur-md opacity-0 group-hover/slider:opacity-100 transition-opacity flex items-center justify-center hover:bg-black/50"
                                            >
                                                <ChevronRight className="h-6 w-6 rotate-180" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setCurrentImgIndex((prev) => (prev < selectedItem.images.length - 1 ? prev + 1 : 0))
                                                }}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/30 text-white backdrop-blur-md opacity-0 group-hover/slider:opacity-100 transition-opacity flex items-center justify-center hover:bg-black/50"
                                            >
                                                <ChevronRight className="h-6 w-6" />
                                            </button>

                                            {/* Dot Indicators */}
                                            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 p-2 rounded-full bg-black/20 backdrop-blur-sm">
                                                {selectedItem.images.map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className={`h-1.5 w-1.5 rounded-full transition-all ${i === currentImgIndex ? "bg-white w-4" : "bg-white/40"}`}
                                                    />
                                                ))}
                                            </div>
                                        </>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-[15]" />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-6 right-6 h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/70 z-30"
                                        onClick={() => setSelectedItem(null)}
                                    >
                                        <X className="h-5 w-5" />
                                    </Button>
                                    <div className="absolute bottom-6 left-10 z-20">
                                        <Badge className={`px-6 py-2 rounded-full border-none font-black text-xs uppercase tracking-widest shadow-2xl ${selectedItem.type === 'found' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                                            }`}>
                                            {selectedItem.type} Record
                                        </Badge>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-10 space-y-10">
                                    <div className="space-y-4">
                                        <DialogTitle className="text-2xl lg:text-3xl font-black tracking-tighter leading-tight">{selectedItem.title}</DialogTitle>
                                        <div className="flex flex-wrap items-center gap-8">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                                    <MapPin className="h-5 w-5 text-primary" />
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Discovery Zone</p>
                                                    <p className="text-sm font-bold">{selectedItem.location}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                                                    <Clock className="h-5 w-5 text-orange-500" />
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Log Timestamp</p>
                                                    <p className="text-sm font-bold">{format(selectedItem.date, "MMMM dd, yyyy 'at' HH:mm")}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <p className="text-[11px] font-black uppercase tracking-widest opacity-40">Verification Intel</p>
                                        <div className="p-8 rounded-[2rem] bg-muted/30 border-2 border-white/10 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                                <Info className="h-20 w-20" />
                                            </div>
                                            <DialogDescription className="text-xl font-medium leading-relaxed italic relative z-10 text-muted-foreground">
                                                "{selectedItem.description}"
                                            </DialogDescription>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-primary/10">
                                        <div className="space-y-4">
                                            <p className="text-[11px] font-black uppercase tracking-widest opacity-40 px-1">Reporter Profile</p>
                                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                                                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shadow-lg">
                                                    <User className="h-6 w-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-base font-black tracking-tight">{selectedItem.posterName}</p>
                                                    <p className="text-xs font-bold opacity-50 uppercase tracking-tighter">Verified Campus Member</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <p className="text-[11px] font-black uppercase tracking-widest opacity-40 px-1">Contact Channel</p>
                                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/5 border border-secondary/10">
                                                <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center shadow-lg">
                                                    <Phone className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-base font-black tracking-tight">{selectedItem.contactInfo}</p>
                                                    <p className="text-xs font-bold opacity-50 uppercase tracking-tighter">Direct Communication</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                  
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 10px;
          display: block !important;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
          border: 3px solid #f1f1f1;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
                </>
            )}
        </div>
    )
}

function Grid2x2(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M3 12h18" />
            <path d="M12 3v18" />
        </svg>
    )
}
