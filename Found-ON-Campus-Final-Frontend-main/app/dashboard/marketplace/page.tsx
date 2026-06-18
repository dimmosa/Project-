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
    Tag,
    ShoppingBag,
    ShoppingCart,
    Laptop,
    Book,
    Package,
    Smartphone,
    CreditCard,
    ArrowUpRight,
    SlidersHorizontal,
    Trash2,
    Edit,
    Building,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
interface MarketItem {
    id: string
    user_id?: number
    title: string
    description: string
    price: number
    category: string
    location: string
    date: Date
    images: string[]
    contactInfo: string
    posterName: string
    condition: string
    seller_dept?: string
}

// Categories
const CATEGORIES = ["All", "Laptops", "Chargers", "Books", "Notes", "Other"]

export default function MarketplacePage() {
    const [items, setItems] = useState<MarketItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [currentUser, setCurrentUser] = useState<any>(null)
    const [activeTab, setActiveTab] = useState("all") // all, my-posts
    const [categoryFilter, setCategoryFilter] = useState<string>("All")
    const [selectedItem, setSelectedItem] = useState<MarketItem | null>(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<MarketItem | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [currentImgIndex, setCurrentImgIndex] = useState(0)
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000])
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        title: "",
        price: "",
        category: "Laptops",
        condition: "Used - Like New",
        description: "",
        location: "",
        contactInfo: "",
        imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
    })

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user") || "{}")
        setCurrentUser(user)
        fetchListings()
    }, [])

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

    const fetchListings = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/marketplace`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
            const data = await response.json()
            if (response.ok) {
                setItems(data.map((item: any) => ({
                    ...item,
                    date: new Date(item.created_at),
                    images: [item.image_url || "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800"],
                    posterName: item.seller_name || "Unknown Seller",
                    contactInfo: item.contact_info || "+92 3XX XXXXXXX",
                    location: item.location || item.seller_dept || "Campus"
                })))
            } else {
                toast.error("Failed to fetch listings")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.title || !formData.price) {
            toast.error("Please fill required fields")
            return
        }
        setIsSubmitting(true)
        try {
            const token = localStorage.getItem("token")
            const dataToSend = new FormData()
            dataToSend.append("title", formData.title)
            dataToSend.append("price", formData.price)
            dataToSend.append("category", formData.category)
            dataToSend.append("condition", formData.condition)
            dataToSend.append("description", formData.description)
            dataToSend.append("location", formData.location)
            dataToSend.append("contactInfo", formData.contactInfo)
            if (selectedFile) {
                dataToSend.append("image", selectedFile)
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/marketplace`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: dataToSend
            })
            const data = await response.json()
            if (response.ok) {
                const newItem = {
                    ...data,
                    date: new Date(data.created_at),
                    images: [data.image_url || formData.imageUrl],
                    posterName: data.seller_name,
                    contactInfo: data.contact_info,
                    location: data.location || data.seller_dept
                }
                setItems([newItem, ...items])
                setShowAddModal(false)
                resetForm()
                toast.success("Listing posted successfully!")
            } else {
                toast.error(data.message || "Failed to create listing")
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
            dataToSend.append("title", formData.title)
            dataToSend.append("price", formData.price)
            dataToSend.append("category", formData.category)
            dataToSend.append("condition", formData.condition)
            dataToSend.append("description", formData.description)
            dataToSend.append("location", formData.location)
            dataToSend.append("contactInfo", formData.contactInfo)
            dataToSend.append("imageUrl", formData.imageUrl)
            if (selectedFile) {
                dataToSend.append("image", selectedFile)
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/marketplace/${editingItem.id}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: dataToSend
            })
            const data = await response.json()
            if (response.ok) {
                setItems(items.map(l => l.id === editingItem.id ? { 
                    ...data, 
                    date: new Date(data.created_at), 
                    images: [data.image_url || formData.imageUrl], 
                    posterName: data.seller_name,
                    contactInfo: data.contact_info,
                    location: data.location || data.seller_dept
                } : l))
                setIsEditModalOpen(false)
                setEditingItem(null)
                resetForm()
                toast.success("Listing updated!")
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
        if (!confirm("Delete this listing permanently?")) return
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/marketplace/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            })
            if (response.ok) {
                setItems(items.filter(l => l.id !== id))
                toast.info("Listing removed")
            } else {
                toast.error("Failed to delete")
            }
        } catch (err) {
            toast.error("Error connecting to server")
        }
    }

    const openEditModal = (item: MarketItem) => {
        setEditingItem(item)
        setFormData({
            title: item.title,
            price: item.price.toString(),
            category: item.category,
            condition: item.condition,
            description: item.description,
            location: item.location || "",
            contactInfo: item.contactInfo || "",
            imageUrl: item.images[0] || "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
        })
        setIsEditModalOpen(true)
    }

    const filteredItems = items.filter(item => {
        const matchesCategory = categoryFilter === "All" || item.category === categoryFilter
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesPrice = item.price >= priceRange[0] && item.price <= priceRange[1]
        const matchesTab = activeTab === "all" || item.user_id === currentUser?.id
        return matchesCategory && matchesSearch && matchesPrice && matchesTab
    })

    const resetForm = () => {
        setFormData({
            title: "",
            price: "",
            category: "Laptops",
            condition: "Used - Like New",
            description: "",
            location: "",
            contactInfo: "",
            imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
        })
        setSelectedFile(null)
        setImagePreview(null)
    }

    return (
        <div className="p-2 lg:p-4 space-y-8 mx-auto">
            {isLoading ? (
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : (
                <>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-10"
                    >
                        {/* Strategic Header */}
                        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/15 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
                            <div className="absolute top-0 right-0 w-[45%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                                <div className="flex items-center gap-6">
                                    <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                                        <ShoppingCart className="h-10 w-10 text-primary" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl lg:text-3xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                                            Infrastructure Marketplace
                                        </h1>
                                        <p className="text-muted-foreground font-medium italic">Strategic asset exchange for the academic ecosystem</p>
                                    </div>
                                </div>
                                <Button
                                    onClick={() => {
                                        resetForm()
                                        setShowAddModal(true)
                                    }}
                                    className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                                >
                                    <Plus className="mr-2 h-5 w-5" />
                                    Sell Something
                                </Button>
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                            <div className="space-y-6 max-w-2xl">
                                <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 shadow-lg mb-4">
                                    <Tag className="h-5 w-5 text-indigo-600 animate-pulse" />
                                    <span className="text-xs font-black uppercase tracking-widest text-indigo-700">Student Marketplace</span>
                                </div>
                                <h1 className="text-xl lg:text-2xl font-black tracking-tighter leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
                                    Buy & <span className="text-indigo-600 italic">Sell</span> Locally
                                </h1>
                                <p className="text-lg lg:text-xl font-medium text-muted-foreground/80 leading-relaxed max-w-xl">
                                    The exclusive student-to-student commerce hub.
                                    Find study materials, electronics, and dorm essentials at student prices.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-muted/30 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
                                    <TabsList className="bg-transparent h-12 gap-1">
                                        <TabsTrigger value="all" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-indigo-600 h-full px-6 font-bold text-xs transition-all shadow-none border-none">
                                            Global Feed
                                        </TabsTrigger>
                                        <TabsTrigger value="my-posts" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-indigo-600 h-full px-6 font-bold text-xs transition-all shadow-none border-none">
                                            My Assets
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>

                                <Dialog open={showAddModal || isEditModalOpen} onOpenChange={(open) => {
                                    if (!open) {
                                        setShowAddModal(false)
                                        setIsEditModalOpen(false)
                                        setEditingItem(null)
                                        resetForm()
                                    }
                                }}>
                                    <DialogTrigger asChild>
                                        {/* <Button 
                                            onClick={() => {
                                                resetForm()
                                                setShowAddModal(true)
                                            }}
                                            size="lg" 
                                            className="h-16 px-10 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-[0.2em] text-xs shadow-2xl hover:scale-105 transition-all"
                                        >
                                            <Plus className="mr-3 h-5 w-5" />
                                            Sell Something
                                        </Button> */}
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[700px] h-[90vh] rounded-[3rem] border-2 shadow-2xl p-0 overflow-hidden flex flex-col">
                                        <form onSubmit={isEditModalOpen ? handleUpdateItem : handleAddItem} className="flex-1 flex flex-col overflow-hidden">
                                            <div className="p-8 lg:p-10 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 border-b relative flex-shrink-0">
                                                <DialogTitle className="text-2xl lg:text-3xl font-black tracking-tight">
                                                    {isEditModalOpen ? "Edit Listing" : "Post Your Item"}
                                                </DialogTitle>
                                                <DialogDescription className="text-lg opacity-60 mt-2">
                                                    {isEditModalOpen ? "Update your item details." : "Reach hundreds of students in seconds."}
                                                </DialogDescription>
                                                <ShoppingBag className="absolute top-10 right-10 h-10 w-10 text-indigo-600 opacity-20" />
                                            </div>
                                            <div className="flex-1 overflow-y-scroll custom-scrollbar p-10 space-y-8">
                                                <div className="grid grid-cols-2 gap-8">
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Category</Label>
                                                        <Select 
                                                            value={formData.category}
                                                            onValueChange={(v) => setFormData({ ...formData, category: v })}
                                                        >
                                                            <SelectTrigger className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6">
                                                                <SelectValue placeholder="Category" />
                                                            </SelectTrigger>
                                                            <SelectContent className="rounded-2xl">
                                                                {CATEGORIES.filter(c => c !== "All").map(cat => (
                                                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Item Title</Label>
                                                        <Input 
                                                            value={formData.title}
                                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                            placeholder="e.g. MacBook Pro, Calculus Book" 
                                                            className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" 
                                                            required 
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-8">
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Price (ILS)</Label>
                                                        <Input 
                                                            type="number" 
                                                            value={formData.price}
                                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                            placeholder="0" 
                                                            className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" 
                                                            required 
                                                        />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Condition</Label>
                                                        <Select 
                                                            value={formData.condition}
                                                            onValueChange={(v) => setFormData({ ...formData, condition: v })}
                                                        >
                                                            <SelectTrigger className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6">
                                                                <SelectValue placeholder="Condition" />
                                                            </SelectTrigger>
                                                            <SelectContent className="rounded-2xl">
                                                                <SelectItem value="New">New</SelectItem>
                                                                <SelectItem value="Used - Like New">Used - Like New</SelectItem>
                                                                <SelectItem value="Used - Good">Used - Good</SelectItem>
                                                                <SelectItem value="Used - Fair">Used - Fair</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <div className="space-y-3">
                                                    <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Detailed Description</Label>
                                                    <Textarea 
                                                        value={formData.description}
                                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                        placeholder="What's for sale? Mention any defects or special features..." 
                                                        className="min-h-[120px] rounded-[1.5rem] bg-muted/20 border-2 font-bold p-6" 
                                                        required 
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-8">
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Pick-up Location</Label>
                                                        <Input 
                                                            value={formData.location}
                                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                            placeholder="e.g. CS Dept, Block B" 
                                                            className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" 
                                                            required 
                                                        />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">WhatsApp/Phone</Label>
                                                        <Input 
                                                            value={formData.contactInfo}
                                                            onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
                                                            className="rounded-2xl h-16 bg-muted/20 border-2 font-bold px-6" 
                                                            required 
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40 px-1">Product Image</Label>
                                                    <div className="grid grid-cols-1 gap-4">
                                                        <div 
                                                            onClick={() => document.getElementById("image-upload")?.click()}
                                                            className="aspect-video rounded-[1.5rem] border-2 border-dashed border-indigo-500/20 bg-indigo-500/5 flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-500/10 transition-all group overflow-hidden relative"
                                                        >
                                                            {imagePreview || formData.imageUrl ? (
                                                                <>
                                                                    <img 
                                                                        src={imagePreview || formData.imageUrl} 
                                                                        alt="Preview" 
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                        <Camera className="h-8 w-8 text-white" />
                                                                        <span className="text-white font-bold ml-2">Change Image</span>
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Camera className="h-8 w-8 text-indigo-500/40 group-hover:text-indigo-500 transition-colors" />
                                                                    <span className="text-[10px] font-black uppercase mt-2 opacity-30">Click to upload photo</span>
                                                                </>
                                                            )}
                                                        </div>
                                                        <input 
                                                            id="image-upload"
                                                            type="file" 
                                                            accept="image/*"
                                                            className="hidden" 
                                                            onChange={handleFileChange}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <DialogFooter className="p-8 lg:p-10 pt-0 flex-shrink-0">
                                                <Button 
                                                    type="submit" 
                                                    disabled={isSubmitting}
                                                    className="w-full h-20 rounded-[1.5rem] bg-indigo-600 text-white font-black text-xl uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                                                >
                                                    {isSubmitting ? "Processing..." : (isEditModalOpen ? "Update Listing" : "Post Listing")}
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </motion.div>

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-4">
                        <Tabs value={categoryFilter} onValueChange={(v: any) => setCategoryFilter(v)} className="bg-muted/30 p-2 rounded-[2rem] border-2 border-white/10 backdrop-blur-md overflow-x-auto no-scrollbar max-w-full">
                            <TabsList className="bg-transparent h-16 gap-2 px-2">
                                {CATEGORIES.map(cat => (
                                    <TabsTrigger
                                        key={cat}
                                        value={cat}
                                        className="rounded-xl data-[state=active]:bg-indigo-600 data-[state=active]:text-white h-full px-8 transition-all font-black uppercase text-[11px] tracking-widest shadow-none border-none whitespace-nowrap"
                                    >
                                        {cat}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>

                        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                            <div className="relative w-full sm:w-[350px]">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input
                                    placeholder="What are you looking for?"
                                    className="h-16 pl-14 pr-6 rounded-3xl bg-card border-2 border-indigo-500/5 shadow-lg font-bold"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="h-16 px-6 rounded-3xl border-2 border-indigo-500/10 bg-card shadow-lg hover:bg-muted/50 transition-all font-black uppercase text-[10px] tracking-widest flex items-center gap-3">
                                        <SlidersHorizontal className="h-5 w-5 text-indigo-500" />
                                        Filters
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md rounded-[2.5rem] border-2 shadow-2xl">
                                    <DialogHeader>
                                        <DialogTitle className="text-2xl font-black">Refine Search</DialogTitle>
                                        <DialogDescription>Adjust parameters to find the perfect deal.</DialogDescription>
                                    </DialogHeader>
                                    <div className="p-4 space-y-8">
                                        <div className="space-y-4">
                                            <Label className="font-black text-[10px] uppercase tracking-widest opacity-40">Price Range (ILS)</Label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold">Min</Label>
                                                    <Input
                                                        type="number"
                                                        value={priceRange[0]}
                                                        onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                                                        className="rounded-xl"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold">Max</Label>
                                                    <Input
                                                        type="number"
                                                        value={priceRange[1]}
                                                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 0])}
                                                        className="rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <Label className="font-black text-[10px] uppercase tracking-widest opacity-40">Condition Preference</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {["New", "Used - Like New", "Used - Good", "Used - Fair"].map(cond => (
                                                    <Button key={cond} variant="outline" className="text-[10px] font-bold h-10 rounded-xl justify-start px-4">{cond}</Button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={() => toast.success("Filters Applied")} className="w-full h-14 rounded-2xl bg-indigo-600 font-black tracking-widest">Apply Filters</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>

                    {/* Grid Display */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredItems.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                                    onClick={() => setSelectedItem(item)}
                                    className="group cursor-pointer"
                                >
                                    <Card className="h-full overflow-hidden rounded-[2.5rem] border-2 border-indigo-500/5 hover:border-indigo-500/20 shadow-xl transition-all hover:shadow-2xl hover:-translate-y-2 bg-card/60 backdrop-blur-md">
                                        <div className="relative aspect-[4/3] overflow-hidden">
                                            <img
                                                src={item.images[0]}
                                                alt={item.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                                            <div className="absolute top-4 left-4 flex gap-2 z-20">
                                                <Badge className="px-4 py-1.5 rounded-full border-none font-black text-[10px] uppercase tracking-widest shadow-lg bg-indigo-600 text-white">
                                                    {item.category}
                                                </Badge>
                                                <Badge className="px-4 py-1.5 rounded-full border-none font-black text-[10px] uppercase tracking-widest shadow-lg bg-white/90 backdrop-blur-md text-indigo-900 border border-indigo-100">
                                                    {item.condition}
                                                </Badge>
                                            </div>

                                            {Number(item.user_id) === Number(currentUser?.id) && (
                                                <div className="absolute top-4 right-4 flex gap-2 z-20">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md text-indigo-600 hover:bg-white shadow-md border border-indigo-50"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            openEditModal(item)
                                                        }}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 rounded-full bg-red-500/90 backdrop-blur-md text-white hover:bg-red-600 shadow-md"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleDeleteItem(item.id)
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}

                                            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-white/90">
                                                    <CreditCard className="h-4 w-4 text-indigo-400" />
                                                    <span className="text-lg font-black tracking-tight">{item.price.toLocaleString()} ILS</span>
                                                </div>
                                            </div>
                                        </div>

                                        <CardContent className="p-8 space-y-4">
                                            <div className="space-y-1">
                                                <h3 className="text-lg font-black tracking-tight group-hover:text-indigo-600 transition-colors truncate">
                                                    {item.title}
                                                </h3>
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
                                                    <p className="text-xs font-bold truncate tracking-tight">{item.location}</p>
                                                </div>
                                            </div>

                                            <p className="text-sm font-medium opacity-60 line-clamp-2 leading-relaxed italic">
                                                "{item.description}"
                                            </p>

                                            <div className="pt-4 flex items-center justify-between border-t border-indigo-500/5">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                                        <User className="h-4 w-4 text-indigo-600" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{item.posterName}</span>
                                                </div>
                                                <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                                                    <ArrowUpRight className="h-5 w-5" />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* Empty State */}
                    {filteredItems.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                            <div className="h-24 w-24 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                                <ShoppingBag className="h-12 w-12 opacity-20" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-black">No Results Found</h3>
                                <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
                            </div>
                            <Button onClick={() => {
                                setCategoryFilter("All")
                                setSearchQuery("")
                                setPriceRange([0, 500000])
                            }} variant="outline" className="rounded-xl px-8 font-bold">Clear All Filters</Button>
                        </div>
                    )}

                    {/* Product Detail Modal */}
                    <Dialog open={!!selectedItem} onOpenChange={(open) => {
                        if (!open) {
                            setSelectedItem(null)
                            setCurrentImgIndex(0)
                        }
                    }}>
                        <DialogContent className="sm:max-w-[800px] h-[90vh] rounded-[3.5rem] border-2 shadow-2xl p-0 overflow-hidden bg-background flex flex-col">
                            {selectedItem && (
                                <div className="flex-1 overflow-y-scroll custom-scrollbar">
                                    <div className="flex flex-col h-full">
                                        {/* Image Slider */}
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

                                            {/* Slider Navigation */}
                                            {selectedItem.images.length > 1 && (
                                                <>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setCurrentImgIndex((prev) => (prev > 0 ? prev - 1 : selectedItem.images.length - 1))
                                                        }}
                                                        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md opacity-0 group-hover/slider:opacity-100 transition-opacity flex items-center justify-center hover:bg-black/60"
                                                    >
                                                        <ChevronRight className="h-6 w-6 rotate-180" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setCurrentImgIndex((prev) => (prev < selectedItem.images.length - 1 ? prev + 1 : 0))
                                                        }}
                                                        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md opacity-0 group-hover/slider:opacity-100 transition-opacity flex items-center justify-center hover:bg-black/60"
                                                    >
                                                        <ChevronRight className="h-6 w-6" />
                                                    </button>

                                                    <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex gap-2 p-2 rounded-full bg-black/30 backdrop-blur-sm">
                                                        {selectedItem.images.map((_, i) => (
                                                            <div
                                                                key={i}
                                                                className={`h-2 w-2 rounded-full transition-all ${i === currentImgIndex ? "bg-white w-6" : "bg-white/40"}`}
                                                            />
                                                        ))}
                                                    </div>
                                                </>
                                            )}

                                            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-[15]" />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="absolute top-6 right-6 h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/70 z-30"
                                                onClick={() => setSelectedItem(null)}
                                            >
                                                <X className="h-6 w-6" />
                                            </Button>

                                            <div className="absolute bottom-6 left-10 z-20 flex gap-3">
                                                <Badge className="px-6 py-2 rounded-full border-none font-black text-xs uppercase tracking-widest shadow-2xl bg-indigo-600 text-white">
                                                    {selectedItem.category}
                                                </Badge>
                                                <Badge className="px-6 py-2 rounded-full border-none font-black text-xs uppercase tracking-widest shadow-2xl bg-indigo-500/20 backdrop-blur-md text-indigo-200">
                                                    {selectedItem.condition}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Product Content */}
                                        <div className="p-10 space-y-10 group/content">
                                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                                <div className="space-y-4">
                                                    <DialogTitle className="text-2xl lg:text-4xl font-black tracking-tighter leading-tight">{selectedItem.title}</DialogTitle>
                                                    <div className="flex flex-wrap items-center gap-8">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                                                <MapPin className="h-5 w-5 text-indigo-600" />
                                                            </div>
                                                            <div className="space-y-0.5">
                                                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Location</p>
                                                                <p className="text-sm font-bold">{selectedItem.location}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                                                <Clock className="h-5 w-5 text-purple-600" />
                                                            </div>
                                                            <div className="space-y-0.5">
                                                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Posted</p>
                                                                <p className="text-sm font-bold">{format(selectedItem.date, "MMMM dd, yyyy")}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="p-6 rounded-[2rem] bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 transform hover:scale-105 transition-transform">
                                                    <p className="text-xs font-black uppercase tracking-widest opacity-70">Asking Price</p>
                                                    <p className="text-3xl font-black">{selectedItem.price.toLocaleString()} ILS</p>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <p className="text-[11px] font-black uppercase tracking-widest opacity-40">Item Description</p>
                                                <div className="p-8 rounded-[2rem] bg-muted/30 border-2 border-white/10 relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                                        <Package className="h-20 w-20" />
                                                    </div>
                                                    <DialogDescription className="text-lg font-medium leading-relaxed italic relative z-10 text-muted-foreground">
                                                        "{selectedItem.description}"
                                                    </DialogDescription>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-indigo-500/10">
                                                <div className="space-y-4">
                                                    <p className="text-[11px] font-black uppercase tracking-widest opacity-40 px-1">Seller Identity</p>
                                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                                                        <div className="h-12 w-12 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg">
                                                            <User className="h-6 w-6 text-white" />
                                                        </div>
                                                        <div>
                                                            <p className="text-base font-black tracking-tight">{selectedItem.posterName}</p>
                                                            <p className="text-xs font-bold opacity-50 uppercase tracking-tighter">Verified Student</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="space-y-4">
                                                    <p className="text-[11px] font-black uppercase tracking-widest opacity-40 px-1">Deal Channel</p>
                                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-pink-500/5 border border-pink-500/10">
                                                        <div className="h-12 w-12 rounded-full bg-pink-600 flex items-center justify-center shadow-lg">
                                                            <Phone className="h-5 w-5 text-white" />
                                                        </div>
                                                        <div>
                                                            <p className="text-base font-black tracking-tight">{selectedItem.contactInfo}</p>
                                                            <p className="text-xs font-bold opacity-50 uppercase tracking-tighter">Direct Deal</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-pink-600/10 border-2 border-indigo-500/20 shadow-xl space-y-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg">
                                                        <Sparkles className="h-6 w-6 text-white" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <h4 className="text-xl font-black tracking-tight">Purchase Protection</h4>
                                                        <p className="text-xs font-bold opacity-60">Meeting on campus? Always meet in public university areas for safety.</p>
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
