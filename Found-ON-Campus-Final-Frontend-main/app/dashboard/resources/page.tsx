"use client"

import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Plus,
  FileText,
  Link as LinkIcon,
  Video,
  Trash2,
  BookOpen,
  Layers,
  Clock,
  Sparkles,
  Copy,
  Tag,
  FolderOpen,
  LayoutGrid,
  ExternalLink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns"
import { cn } from "@/lib/utils"

type ResourceType = "Note" | "Past Paper" | "Link" | "Video" | "Other"

interface Resource {
  id: number
  title: string
  type: ResourceType
  content_url: string | null
  description: string | null
  category: string | null
  course_id: number | null
  created_at: string
}

const RESOURCE_TYPES: ResourceType[] = ["Note", "Past Paper", "Link", "Video", "Other"]

function normalizeRow(row: Record<string, unknown>): Resource {
  return {
    id: Number(row.id),
    title: String(row.title ?? ""),
    type: (RESOURCE_TYPES.includes(row.type as ResourceType) ? row.type : "Other") as ResourceType,
    content_url: row.content_url != null ? String(row.content_url) : null,
    description: row.description != null ? String(row.description) : null,
    category: row.category != null ? String(row.category) : "General",
    course_id: row.course_id != null ? Number(row.course_id) : null,
    created_at: String(row.created_at ?? ""),
  }
}

function typeMeta(type: ResourceType) {
  switch (type) {
    case "Note":
      return { Icon: FileText, chip: "bg-primary/15 text-primary border-primary/25" }
    case "Past Paper":
      return { Icon: Layers, chip: "bg-secondary/15 text-secondary border-secondary/25" }
    case "Link":
      return { Icon: LinkIcon, chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" }
    case "Video":
      return { Icon: Video, chip: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20" }
    default:
      return { Icon: FolderOpen, chip: "bg-muted text-muted-foreground border-border" }
  }
}

function getValidUrl(url: string | null) {
  if (!url?.trim()) return "#"
  const t = url.trim()
  if (t.startsWith("http://") || t.startsWith("https://")) return t
  return `https://${t}`
}

export default function ResourceVaultPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [courses, setCourses] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<ResourceType | "all">("all")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [newResource, setNewResource] = useState({
    title: "",
    type: "Note" as ResourceType,
    contentUrl: "",
    description: "",
    category: "General",
  })
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")

  useEffect(() => {
    void fetchResources()
    void fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setCourses(Array.isArray(data) ? data.map((c: { id: number; name: string }) => ({ id: c.id, name: c.name })) : [])
      }
    } catch {
      /* ignore */
    }
  }

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/resources`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok && Array.isArray(data)) {
        setResources(data.map((r: Record<string, unknown>) => normalizeRow(r)))
      }
    } catch {
      toast.error("Could not load resources")
    } finally {
      setLoading(false)
    }
  }

  const categories = useMemo(() => {
    const s = new Set<string>()
    resources.forEach((r) => {
      const c = (r.category || "General").trim()
      if (c) s.add(c)
    })
    return Array.from(s).sort((a, b) => a.localeCompare(b))
  }, [resources])

  const stats = useMemo(() => {
    const byType = Object.fromEntries(RESOURCE_TYPES.map((t) => [t, 0])) as Record<ResourceType, number>
    resources.forEach((r) => {
      byType[r.type] = (byType[r.type] || 0) + 1
    })
    return { total: resources.length, byType }
  }, [resources])

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return resources.filter((r) => {
      const title = r.title.toLowerCase()
      const desc = (r.description ?? "").toLowerCase()
      const cat = (r.category ?? "").toLowerCase()
      const matchesSearch = !q || title.includes(q) || desc.includes(q) || cat.includes(q)
      const matchesType = filterType === "all" || r.type === filterType
      const matchesCat = filterCategory === "all" || (r.category || "General") === filterCategory
      return matchesSearch && matchesType && matchesCat
    })
  }, [resources, searchQuery, filterType, filterCategory])

  const handleAddResource = async () => {
    if (!newResource.title.trim() || !newResource.contentUrl.trim()) {
      toast.error("Title and link / URL are required")
      return
    }
    setSaving(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/resources`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseId: selectedCourseId ? Number(selectedCourseId) : null,
          title: newResource.title.trim(),
          type: newResource.type,
          contentUrl: newResource.contentUrl.trim(),
          description: newResource.description.trim() || null,
          category: newResource.category.trim() || "General",
        }),
      })
      if (response.ok) {
        toast.success("Saved to your vault")
        setIsAddModalOpen(false)
        setNewResource({ title: "", type: "Note", contentUrl: "", description: "", category: "General" })
        setSelectedCourseId("")
        void fetchResources()
      } else {
        toast.error("Could not save resource")
      }
    } catch {
      toast.error("Could not save resource")
    } finally {
      setSaving(false)
    }
  }

  const openDelete = (id: number) => {
    setPendingDeleteId(id)
    setDeleteOpen(true)
  }

  const confirmDelete = async () => {
    if (pendingDeleteId == null) return
    setDeleting(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/resources/${pendingDeleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        toast.success("Removed from vault")
        setResources((prev) => prev.filter((r) => r.id !== pendingDeleteId))
        setDeleteOpen(false)
        setPendingDeleteId(null)
      } else {
        toast.error("Delete failed")
      }
    } catch {
      toast.error("Delete failed")
    } finally {
      setDeleting(false)
    }
  }

  const copyLink = async (url: string | null) => {
    const u = getValidUrl(url)
    if (u === "#") {
      toast.error("No link to copy")
      return
    }
    try {
      await navigator.clipboard.writeText(u)
      toast.success("Link copied")
    } catch {
      toast.error("Could not copy")
    }
  }

  const createdLabel = (iso: string) => {
    try {
      const d = parseISO(iso)
      if (!isValid(d)) return "—"
      return format(d, "MMM d, yyyy")
    } catch {
      return "—"
    }
  }

  const relativeCreated = (iso: string) => {
    try {
      const d = parseISO(iso)
      if (!isValid(d)) return null
      return formatDistanceToNow(d, { addSuffix: true })
    } catch {
      return null
    }
  }

  const pendingDeleteTitle = resources.find((r) => r.id === pendingDeleteId)?.title ?? "this item"

  return (
    <div className="p-2 lg:p-6 mx-auto space-y-8 pb-16">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2.5rem] border-2 border-primary/20 bg-gradient-to-br from-primary/[0.08] via-card to-secondary/[0.06] p-8 md:p-10 shadow-sm"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="flex items-start gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-background/80 shadow-inner">
              <LayoutGrid className="h-7 w-7 text-primary" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="secondary" className="font-semibold gap-1">
                  <Sparkles className="h-3 w-3" /> Resource Vault
                </Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight" style={{ fontFamily: "var(--font-heading, inherit)" }}>
                Your study library
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl leading-relaxed">
                Notes, past papers, lecture links, and videos — one place. Everything here is tied to your account and opens in a new tab.
              </p>
            </div>
          </div>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 shrink-0 rounded-2xl px-8 font-bold shadow-lg shadow-primary/15">
                <Plus className="mr-2 h-5 w-5" />
                Add resource
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg rounded-[2rem] border-2 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-black tracking-tight">Add to vault</DialogTitle>
                <DialogDescription>
                  Paste a URL (Drive, Notion, YouTube, course site). Optional course link helps you stay organized.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="rv-title" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Title *
                  </Label>
                  <Input
                    id="rv-title"
                    placeholder="e.g. Midterm formula sheet"
                    value={newResource.title}
                    onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                    className="rounded-xl h-11"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Type</Label>
                    <Select
                      value={newResource.type}
                      onValueChange={(val) => setNewResource({ ...newResource, type: val as ResourceType })}
                    >
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RESOURCE_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rv-cat" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Category
                    </Label>
                    <Input
                      id="rv-cat"
                      placeholder="General, Exam prep…"
                      value={newResource.category}
                      onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
                      className="rounded-xl h-11"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Course (optional)</Label>
                  <Select value={selectedCourseId || "__none__"} onValueChange={(v) => setSelectedCourseId(v === "__none__" ? "" : v)}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="No course" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">No course</SelectItem>
                      {courses.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rv-url" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    URL / link *
                  </Label>
                  <Input
                    id="rv-url"
                    placeholder="https://…"
                    value={newResource.contentUrl}
                    onChange={(e) => setNewResource({ ...newResource, contentUrl: e.target.value })}
                    className="rounded-xl h-11 font-mono text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rv-desc" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Description
                  </Label>
                  <Textarea
                    id="rv-desc"
                    placeholder="What will you use this for?"
                    value={newResource.description}
                    onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                    className="rounded-xl min-h-[88px] resize-none"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setIsAddModalOpen(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button className="rounded-xl font-bold" onClick={() => void handleAddResource()} disabled={saving}>
                  {saving ? "Saving…" : "Save to vault"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </motion.section>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="rounded-2xl border bg-card/80">
          <CardContent className="p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total</p>
            <p className="text-2xl font-black tabular-nums mt-1">{stats.total}</p>
          </CardContent>
        </Card>
        {RESOURCE_TYPES.map((t) => {
          const { Icon } = typeMeta(t)
          return (
            <Card key={t} className="rounded-2xl border bg-card/80">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/60">
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground truncate">{t}</p>
                  <p className="text-xl font-black tabular-nums">{stats.byType[t]}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Toolbar */}
      <Card className="rounded-[1.75rem] border shadow-sm overflow-hidden">
        <CardContent className="p-4 md:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search title, description, category…"
                className="pl-10 h-11 rounded-xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full lg:w-[200px] h-11 rounded-xl">
                <Tag className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={filterType === "all" ? "default" : "outline"}
              size="sm"
              className="rounded-full h-9 text-xs font-bold"
              onClick={() => setFilterType("all")}
            >
              All types
            </Button>
            {RESOURCE_TYPES.map((t) => (
              <Button
                key={t}
                type="button"
                variant={filterType === t ? "default" : "outline"}
                size="sm"
                className="rounded-full h-9 text-xs font-bold"
                onClick={() => setFilterType(t)}
              >
                {t}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 rounded-[1.75rem] bg-muted animate-pulse" />
          ))}
        </div>
      ) : filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredResources.map((resource, idx) => {
              const { Icon, chip } = typeMeta(resource.type)
              const url = getValidUrl(resource.content_url)
              const rel = relativeCreated(resource.created_at)
              return (
                <motion.div
                  key={resource.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ delay: idx * 0.02 }}
                >
                  <Card className="group h-full overflow-hidden rounded-[1.75rem] border bg-card/90 hover:border-primary/35 hover:shadow-lg transition-all duration-300 flex flex-col">
                    <CardContent className="p-0 flex flex-col h-full">
                      <div className={cn("p-5 pb-3 border-b bg-muted/20")}>
                        <div className="flex items-start justify-between gap-3">
                          <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl border", chip)}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <Badge variant="outline" className={cn("text-[10px] font-bold uppercase tracking-wide shrink-0", chip)}>
                            {resource.type}
                          </Badge>
                        </div>
                        <h3 className="mt-4 font-bold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                          {resource.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-background/80 border px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                            <Tag className="h-3 w-3" />
                            {resource.category || "General"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                            <Clock className="h-3 w-3" />
                            {createdLabel(resource.created_at)}
                            {rel ? <span className="opacity-70">· {rel}</span> : null}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed min-h-[3.75rem]">
                          {resource.description?.trim() || "No description — open the link for full context, or add a note next time you save a resource."}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2 mt-auto pt-2">
                          <Button asChild size="sm" className="rounded-xl font-bold gap-1.5">
                            <a href={url} target="_blank" rel="noopener noreferrer">
                              Open
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-xl font-bold gap-1.5"
                            onClick={() => void copyLink(resource.content_url)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="rounded-xl font-bold text-destructive hover:text-destructive hover:bg-destructive/10 ml-auto"
                            onClick={() => openDelete(resource.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed bg-muted/15 px-8 py-20 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-black tracking-tight">
            {resources.length === 0 ? "Vault is empty" : "No matches"}
          </h3>
          <p className="text-muted-foreground mt-2 max-w-md text-sm">
            {resources.length === 0
              ? "Add your first link or note — exam papers, lecture playlists, and shared docs all belong here."
              : "Try another search or reset the type / category filters."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {resources.length === 0 ? (
              <Button className="rounded-xl font-bold" onClick={() => setIsAddModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add resource
              </Button>
            ) : (
              <>
                <Button variant="outline" className="rounded-xl font-bold" onClick={() => { setSearchQuery(""); setFilterType("all"); setFilterCategory("all") }}>
                  Clear filters
                </Button>
                <Button className="rounded-xl font-bold" onClick={() => setIsAddModalOpen(true)}>
                  Add resource
                </Button>
              </>
            )}
          </div>
        </motion.div>
      )}

      <AlertDialog open={deleteOpen} onOpenChange={(open) => { if (!deleting) { setDeleteOpen(open); if (!open) setPendingDeleteId(null) } }}>
        <AlertDialogContent className="rounded-[1.75rem] border-2">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black tracking-tight">Remove from vault?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              <span className="font-semibold text-foreground">&ldquo;{pendingDeleteTitle}&rdquo;</span> will be deleted permanently. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="rounded-xl font-bold">
              Cancel
            </AlertDialogCancel>
            <Button variant="destructive" className="rounded-xl font-bold" disabled={deleting} onClick={() => void confirmDelete()}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
