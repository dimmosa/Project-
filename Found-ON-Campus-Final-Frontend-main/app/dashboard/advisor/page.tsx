"use client"

import { useState, useEffect, useRef } from "react"
import mermaid from "mermaid"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import {
  MessageSquare,
  Plus,
  Search,
  MoreVertical,
  Send,
  Trash2,
  ChevronLeft,
  Sparkles,
  BookOpen,
  FileText,
  User,
  Bot,
  Loader2,
  X,
  History,
  GraduationCap,
  Brain,
  CheckCircle2,
  ChevronRight,
  Download,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ChatMessage {
  id: number
  role: "user" | "assistant"
  content: string
  attachment_url?: string
  created_at: string
}

interface Chat {
  id: number
  title: string
  context_type: "course" | "assignment" | "none"
  context_id?: number
  updated_at: string
  messages?: ChatMessage[]
}

interface Course {
  id: number
  name: string
}

interface Assignment {
  id: number
  title: string
  course: string
}

const FlashcardDeck = ({ cards }: { cards: { front: string, back: string }[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const nextCard = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setIsFlipped(false)
    }
  }

  const prevCard = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1)
      setIsFlipped(false)
    }
  }

  const card = cards[currentIndex]

  return (
    <div className="flex flex-col items-center gap-6 py-6 w-full max-w-[450px] mx-auto overflow-visible">
      <div className="relative w-full aspect-[4/5] group perspective-1000">
        {/* Visual Stack Decoration */}
        {cards.length > 1 && currentIndex < cards.length - 1 && (
          <>
            <div className="absolute inset-0 translate-x-3 translate-y-3 bg-primary/20 rounded-[2.5rem] -z-10 blur-sm" />
            <div className="absolute inset-0 translate-x-6 translate-y-6 bg-primary/10 rounded-[2.5rem] -z-20 blur-sm" />
          </>
        )}

        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
          style={{ transformStyle: "preserve-3d" }}
          className="w-full h-full relative cursor-pointer"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front */}
          <div
            className="absolute inset-0 backface-hidden bg-gradient-to-br from-primary to-[#ff5722] rounded-[2.5rem] p-10 flex flex-col justify-between text-white shadow-2xl border-4 border-white/10"
          >
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-3xl font-black leading-tight tracking-tight pt-4">{card.front}</h3>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] opacity-70 group-hover:opacity-100 transition-opacity mt-auto">
              <Sparkles className="h-4 w-4" /> Click to Flip & See Answer
            </div>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 backface-hidden bg-gradient-to-br from-secondary to-[#4caf50] rounded-[2.5rem] p-10 flex flex-col justify-between text-white shadow-2xl border-4 border-white/10"
            style={{ transform: "rotateY(180deg)" }}
          >
            <div className="space-y-6">
              <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                <CheckCircle2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 opacity-60">AI Verified Answer</p>
                <p className="text-xl font-bold leading-relaxed italic">"{card.back}"</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] opacity-70 group-hover:opacity-100 transition-opacity mt-auto">
              Click to Flip back to Question
            </div>
          </div>
        </motion.div>

        {/* Navigation Controls */}
        <div className="absolute top-1/2 -left-4 lg:-left-16 -translate-y-1/2 z-30">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevCard}
            disabled={currentIndex === 0}
            className="h-12 w-12 rounded-full bg-background/80 backdrop-blur-md border-2 border-border shadow-xl hover:bg-primary hover:text-white transition-all disabled:opacity-0"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
        </div>
        <div className="absolute top-1/2 -right-4 lg:-right-16 -translate-y-1/2 z-30">
          <Button
            variant="ghost"
            size="icon"
            onClick={nextCard}
            disabled={currentIndex === cards.length - 1}
            className="h-12 w-12 rounded-full bg-background/80 backdrop-blur-md border-2 border-border shadow-xl hover:bg-primary hover:text-white transition-all disabled:opacity-0"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm font-black tracking-[0.3em] opacity-40 uppercase">
          {currentIndex + 1} / {cards.length}
        </p>
        <div className="flex gap-1.5">
          {cards.map((_, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{ width: i === currentIndex ? 24 : 6 }}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-primary' : 'bg-muted-foreground/20'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Extract inner Mermaid source from assistant message (fenced or raw). */
function extractMermaidBlock(content: string): string | null {
  const fenced = content.match(/```\s*mermaid\s*\n?([\s\S]*?)```/i)
  if (fenced?.[1]?.trim()) return fenced[1].trim()

  const genericFence = content.match(
    /```\s*\n?((?:flowchart|graph|mindmap|sequenceDiagram)\b[\s\S]*?)```/i
  )
  if (genericFence?.[1]?.trim()) return genericFence[1].trim()

  const t = content.trim()
  if (/^(flowchart|graph|mindmap|sequenceDiagram)\b/im.test(t)) return t

  return null
}

function diagramIntroText(full: string): string {
  if (!/```\s*mermaid/i.test(full)) return ""
  const intro = full.split(/```\s*mermaid/i)[0].trim()
  return intro
}

function normalizeMermaidCode(raw: string): string {
  let c = raw.replace(/\uFEFF/g, "").trim()
  c = c.replace(/^graph\s+(TD|TB)\b/gi, "flowchart TB")
  c = c.replace(/^graph\s+LR\b/gi, "flowchart LR")
  c = c.replace(/^graph\s+RL\b/gi, "flowchart RL")
  c = c.replace(/^graph\s+BT\b/gi, "flowchart BT")
  return c
}

function parseSvgExportSize(svg: SVGSVGElement): { w: number; h: number } {
  let w = svg.width?.baseVal?.value ?? 0
  let h = svg.height?.baseVal?.value ?? 0
  const vb = svg.viewBox?.baseVal
  if (vb && (w <= 0 || h <= 0)) {
    w = vb.width || w
    h = vb.height || h
  }
  if (w <= 0 || h <= 0) {
    try {
      const b = svg.getBBox()
      w = Math.max(b.width, 400)
      h = Math.max(b.height, 300)
    } catch {
      w = 1200
      h = 800
    }
  }
  return { w: Math.ceil(Math.min(w, 4096)), h: Math.ceil(Math.min(h, 4096)) }
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.rel = "noopener"
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Rasterize in-page Mermaid SVG to PNG or JPEG for download. */
async function rasterizeSvgToBlob(svgEl: SVGSVGElement, mime: "image/png" | "image/jpeg"): Promise<Blob> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement
  const { w, h } = parseSvgExportSize(svgEl)
  clone.setAttribute("width", String(w))
  clone.setAttribute("height", String(h))

  const serializer = new XMLSerializer()
  let source = serializer.serializeToString(clone)
  if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(source)) {
    source = source.replace(/<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg" ')
  }

  const svgDataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source)
  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error("Could not load diagram for export"))
    img.src = svgDataUrl
  })

  const scale = 2
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, w * scale)
  canvas.height = Math.max(1, h * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not available")

  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.drawImage(img, 0, 0, w, h)

  return await new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error("Export produced empty file"))
      },
      mime,
      mime === "image/jpeg" ? 0.92 : undefined
    )
  })
}

let mermaidInitialized = false
function ensureMermaidInitialized() {
  if (mermaidInitialized) return
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "neutral",
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: "basis",
      padding: 16,
      nodeSpacing: 50,
      rankSpacing: 55,
    },
    themeVariables: {
      primaryColor: "#fff5f0",
      primaryTextColor: "#1c1917",
      primaryBorderColor: "#ea580c",
      lineColor: "#c2410c",
      secondaryColor: "#f5f5f4",
      tertiaryColor: "#ffffff",
    },
  })
  mermaidInitialized = true
}

const StudyDiagram = ({ code }: { code: string }) => {
  const [svg, setSvg] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const diagramWrapRef = useRef<HTMLDivElement>(null)

  const handleDownloadImage = async (format: "png" | "jpeg") => {
    const wrap = diagramWrapRef.current
    const svgEl = wrap?.querySelector("svg")
    if (!svgEl) {
      toast.error("Diagram is not ready yet — try again in a moment.")
      return
    }
    setExporting(true)
    try {
      const mime = format === "png" ? "image/png" : "image/jpeg"
      const blob = await rasterizeSvgToBlob(svgEl, mime)
      const ext = format === "png" ? "png" : "jpg"
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")
      triggerFileDownload(blob, `Found On Campus-mindmap-${stamp}.${ext}`)
      toast.success(format === "png" ? "Downloaded PNG" : "Downloaded JPEG (.jpg)")
    } catch (e) {
      console.error(e)
      toast.error("Could not export image. If this keeps happening, try a simpler diagram.")
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    setSvg("")
    setError(null)
    const normalized = normalizeMermaidCode(code)
    if (!normalized) return

    const run = async () => {
      try {
        ensureMermaidInitialized()
        const id = `d-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
        const { svg: out } = await mermaid.render(id, normalized)
        if (!cancelled) {
          setSvg(out)
          setError(null)
        }
      } catch (err: unknown) {
        console.error("Mermaid render error:", err)
        const msg = err instanceof Error ? err.message : "Could not render diagram"
        if (!cancelled) {
          setError(msg)
          setSvg("")
        }
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [code])

  if (error) {
    return (
      <div className="space-y-3 rounded-[1.5rem] border-2 border-destructive/25 bg-destructive/5 p-4 md:p-5">
        <p className="text-sm font-bold text-destructive">Diagram could not be drawn</p>
        <p className="text-xs text-muted-foreground">{error}</p>
        <pre className="max-h-48 overflow-auto rounded-xl border bg-muted/50 p-3 text-[11px] leading-relaxed font-mono whitespace-pre-wrap">
          {code}
        </pre>
      </div>
    )
  }

  if (!svg) {
    return <div className="h-40 w-full rounded-[1.5rem] border-2 border-dashed border-primary/20 bg-muted/30 animate-pulse" />
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mr-auto max-sm:w-full max-sm:mb-1">
          Download
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl h-9 gap-1.5 font-bold text-xs"
          disabled={exporting}
          onClick={() => void handleDownloadImage("png")}
        >
          {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          PNG
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl h-9 gap-1.5 font-bold text-xs"
          disabled={exporting}
          onClick={() => void handleDownloadImage("jpeg")}
        >
          {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          JPEG
        </Button>
        <span className="text-[10px] text-muted-foreground hidden sm:inline">(.jpg file)</span>
      </div>
      <div
        ref={diagramWrapRef}
        className="study-diagram w-full overflow-x-auto rounded-[1.5rem] border-2 border-primary/20 bg-background/95 p-4 md:p-6 shadow-inner dark:bg-card/90 [&_svg]:max-w-none"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  )
}

const ToolLoader = ({ name }: { name: string }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/20 backdrop-blur-md"
  >
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="relative p-10 rounded-[3rem] bg-card/90 border-2 border-primary/20 shadow-[0_0_80px_rgba(255,68,0,0.15)] flex flex-col items-center gap-6 max-w-sm"
    >
      <div className="absolute -inset-10 bg-primary/10 rounded-full blur-3xl animate-pulse -z-10" />

      <div className="relative h-24 w-24">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-2xl border-2 border-t-primary border-l-primary/30 border-r-transparent border-b-transparent"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {name.toLowerCase().includes('flashcard') ? (
              <Sparkles className="h-10 w-10 text-primary" />
            ) : (
              <Brain className="h-10 w-10 text-primary" />
            )}
          </motion.div>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-xl font-black tracking-tight">Generating {name}</h2>
        <div className="flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              className="h-1.5 w-1.5 rounded-full bg-primary"
            />
          ))}
        </div>
      </div>
    </motion.div>
  </motion.div>
)

export default function ChatbotPage() {
  const [chats, setChats] = useState<Chat[]>([])
  const [activeChat, setActiveChat] = useState<Chat | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  // Selection Modals
  const [showContextModal, setShowContextModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showFlashcardModal, setShowFlashcardModal] = useState(false)
  const [flashcardCount, setFlashcardCount] = useState("5")
  const [isToolLoading, setIsToolLoading] = useState(false)
  const [loadingToolName, setLoadingToolName] = useState<string>("")
  const [chatToDelete, setChatToDelete] = useState<number | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [selectedType, setSelectedType] = useState<"course" | "assignment" | "none">("none")
  const [selectedId, setSelectedId] = useState<string>("")

  /** Scrollable messages panel — we set scrollTop so opening a chat lands on the latest messages. */
  const messagesScrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchChats()
    fetchMetadata()
  }, [])

  useEffect(() => {
    if (!activeChat) return
    const el = messagesScrollRef.current
    if (!el) return
    const scrollToBottom = () => {
      el.scrollTop = el.scrollHeight
    }
    scrollToBottom()
    const raf = requestAnimationFrame(scrollToBottom)
    const timers = [0, 80, 200, 450].map((ms) => setTimeout(scrollToBottom, ms))
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
    }
  }, [activeChat?.id, activeChat?.messages, isSending])

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setChats(data)
    } catch (err) {
      toast.error("Failed to load chat history")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchMetadata = async () => {
    try {
      const token = localStorage.getItem("token")
      const [coursesRes, assignmentsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, { headers: { "Authorization": `Bearer ${token}` } }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-assignment`, { headers: { "Authorization": `Bearer ${token}` } })
      ])

      if (coursesRes.ok) setCourses(await coursesRes.json())
      if (assignmentsRes.ok) setAssignments(await assignmentsRes.json())
    } catch (err) { }
  }

  const handleStartNewChat = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contextType: selectedType,
          contextId: selectedId ? parseInt(selectedId) : null
        })
      })
      const data = await response.json()
      if (response.ok) {
        setChats([data, ...chats])
        setActiveChat(data)
        setShowContextModal(false)
        setSelectedType("none")
        setSelectedId("")
      }
    } catch (err) {
      toast.error("Failed to create chat")
    } finally {
      setIsLoading(false)
    }
  }

  const loadChatDetails = async (chatId: number) => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${chatId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setActiveChat(data)
    } catch (err) {
      toast.error("Failed to load chat")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() || !activeChat || message.length > 2000) return

    const userMsg = message
    setMessage("")
    setIsSending(true)

    // Optimistic update
    const tempMsg: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: userMsg,
      created_at: new Date().toISOString()
    }
    setActiveChat(prev => prev ? { ...prev, messages: [...(prev.messages || []), tempMsg] } : null)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${activeChat.id}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ content: userMsg })
      })
      const data = await response.json()
      if (response.ok) {
        setActiveChat(prev => prev ? {
          ...prev,
          messages: [...(prev.messages || []).filter(m => m.id !== tempMsg.id), tempMsg, data]
        } : null)
        fetchChats() // Refresh sidebar order
      }
    } catch (err) {
      toast.error("Failed to send message")
    } finally {
      setIsSending(false)
    }
  }

  const handleDeleteChat = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setChatToDelete(id)
    setShowDeleteModal(true)
  }

  const confirmDeleteChat = async () => {
    if (!chatToDelete) return

    try {
      const token = localStorage.getItem("token")
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${chatToDelete}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      setChats(chats.filter(c => c.id !== chatToDelete))
      if (activeChat?.id === chatToDelete) setActiveChat(null)
      toast.success("Chat permanently deleted")
    } catch (err) {
      toast.error("Failed to delete chat")
    } finally {
      setShowDeleteModal(false)
      chatToDelete && setChatToDelete(null)
    }
  }

  const handleGenerateFlashcards = async () => {
    if (!activeChat) return
    setIsToolLoading(true)
    setLoadingToolName("Flashcards")
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${activeChat.id}/tools/flashcards`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ count: parseInt(flashcardCount) })
      })
      const data = await response.json()
      if (response.ok) {
        setActiveChat(prev => prev ? { ...prev, messages: [...(prev.messages || []), data] } : null)
        setShowFlashcardModal(false)
        toast.success("AI Flashcards generated!")
      }
    } catch (err) {
      toast.error("Failed to generate flashcards")
    } finally {
      setIsToolLoading(false)
      setLoadingToolName("")
    }
  }

  const handleGenerateMindmap = async () => {
    if (!activeChat) return
    setIsToolLoading(true)
    setLoadingToolName("Study Mindmap")
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chats/${activeChat.id}/tools/mindmap`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setActiveChat(prev => prev ? { ...prev, messages: [...(prev.messages || []), data] } : null)
        toast.success("AI Mindmap generated!")
      }
    } catch (err) {
      toast.error("Failed to generate mindmap")
    } finally {
      setIsToolLoading(false)
      setLoadingToolName("")
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background overflow-hidden relative">
      <AnimatePresence>
        {isToolLoading && <ToolLoader name={loadingToolName} />}
      </AnimatePresence>

      {/* Inner Sidebar: Chat History */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-80 border-r border-border/50 bg-muted/20 flex flex-col hidden lg:flex"
      >
        <div className="p-6 space-y-4">
          <Button
            onClick={() => setShowContextModal(true)}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Plus className="mr-2 h-5 w-5" />
            New Academic Chat
          </Button>

          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 rounded-xl border-2 bg-background/50 focus:ring-4 focus:ring-primary/10 transition-all font-bold text-sm border-border/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pb-6">
          <div className="px-4 space-y-6">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-30 px-3 mb-1 mt-2">
                {searchQuery ? `Search Results (${chats.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase())).length})` : "Recent Discussions"}
              </p>
              {chats
                .filter(chat => chat.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(chat => (
                  <div
                    key={chat.id}
                    onClick={() => loadChatDetails(chat.id)}
                    className={`group relative p-4 rounded-2xl cursor-pointer transition-all border-2 ${activeChat?.id === chat.id
                      ? 'bg-primary/5 border-primary/30 shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-muted/50 hover:border-border/50'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl shrink-0 ${chat.context_type === 'course' ? 'bg-blue-500/10 text-blue-500' :
                        chat.context_type === 'assignment' ? 'bg-orange-500/10 text-orange-500' : 'bg-muted text-muted-foreground'
                        }`}>
                        {chat.context_type === 'course' ? <BookOpen className="h-4 w-4" /> :
                          chat.context_type === 'assignment' ? <FileText className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0 pr-8">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="font-bold text-sm truncate leading-tight cursor-help">{chat.title}</p>
                            </TooltipTrigger>
                            <TooltipContent className="rounded-xl border-2 shadow-2xl bg-white backdrop-blur-xl p-3 max-w-[250px] z-50">
                              <p className="text-xs font-black leading-relaxed text-black">{chat.title}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <p className="text-[10px] font-bold text-muted-foreground/60 mt-0.5">
                          {new Date(chat.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleDeleteChat(chat.id, e)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 h-8 w-8 text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-card/10 backdrop-blur-3xl overflow-hidden">
        <AnimatePresence mode="wait">
          {!activeChat ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative mb-10">
                <div className="absolute -inset-8 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 rounded-full blur-3xl opacity-40 animate-pulse" />
                <div className="relative p-8 rounded-[3rem] bg-gradient-to-br from-primary to-accent text-white shadow-2xl">
                  <Bot className="h-16 w-16" />
                </div>
              </div>
              <h2 className="text-4xl font-black tracking-tight mb-4" style={{ fontFamily: "var(--font-heading)" }}>
                Academic AI Advisor
              </h2>
              <p className="text-xl text-muted-foreground max-w-lg font-medium leading-relaxed mb-10">
                Welcome back! Select a course or assignment to get specialized help, or start a general brainstorming session.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                <Button
                  onClick={() => { setSelectedType("course"); setShowContextModal(true); }}
                  variant="outline"
                  className="h-24 rounded-3xl border-2 hover:border-primary hover:bg-primary/5 transition-all group p-6"
                >
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <span className="font-black uppercase tracking-widest text-xs">Course Help</span>
                    </div>
                    <p className="text-muted-foreground text-[10px] font-bold">Discuss specific course materials</p>
                  </div>
                </Button>
                <Button
                  onClick={() => { setSelectedType("assignment"); setShowContextModal(true); }}
                  variant="outline"
                  className="h-24 rounded-3xl border-2 hover:border-primary hover:bg-primary/5 transition-all group p-6"
                >
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-coral-500/10 text-coral-500 group-hover:scale-110 transition-transform">
                        <FileText className="h-5 w-5" />
                      </div>
                      <span className="font-black uppercase tracking-widest text-xs">Assignment Prep</span>
                    </div>
                    <p className="text-muted-foreground text-[10px] font-bold">Review requirements and get tips</p>
                  </div>
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col min-h-0"
            >
              {/* Chat Header */}
              <div className="h-20 border-b border-border/40 bg-card/50 backdrop-blur-xl px-8 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl ${activeChat.context_type === 'course' ? 'bg-blue-500/10 text-blue-500' :
                    activeChat.context_type === 'assignment' ? 'bg-coral-500/10 text-coral-500' : 'bg-primary/10 text-primary'
                    }`}>
                    {activeChat.context_type === 'course' ? <BookOpen className="h-5 w-5" /> :
                      activeChat.context_type === 'assignment' ? <FileText className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight line-clamp-1">{activeChat.title}</h3>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">AI Active Context</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleGenerateMindmap}
                          disabled={isToolLoading}
                          className="h-10 w-10 rounded-xl hover:bg-primary/10 text-primary transition-all"
                        >
                          {isToolLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Brain className="h-5 w-5" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Generate AI Mindmap</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowFlashcardModal(true)}
                          disabled={isToolLoading}
                          className="h-10 w-10 rounded-xl hover:bg-secondary/10 text-secondary transition-all"
                        >
                          <Sparkles className="h-5 w-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Create AI Flashcards</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="h-5 w-5" /></Button>
                </div>
              </div>

              {/* Messages Area */}
              <div ref={messagesScrollRef} className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
                <div className="max-w-4xl mx-auto space-y-8">
                  {activeChat.messages?.map((msg, idx) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex items-start gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center shadow-lg ${msg.role === 'user'
                          ? 'bg-gradient-to-br from-primary to-accent text-white'
                          : 'bg-card border-2 border-border/50 text-primary'
                          }`}>
                          {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                        </div>
                        <div className={`relative p-5 rounded-[1.5rem] shadow-sm border-2 ${msg.role === 'user'
                          ? 'bg-primary/5 border-primary/20 rounded-tr-none'
                          : 'bg-muted/30 border-border/20 rounded-tl-none'
                          }`}>
                          <div className="text-sm font-bold leading-relaxed whitespace-pre-wrap">
                            {msg.content.includes('[{"front":') ? (
                              <div className="space-y-6 overflow-visible w-full">
                                <p className="text-primary font-black uppercase tracking-widest text-[10px] bg-primary/10 w-fit px-3 py-1 rounded-full">{msg.content.split('\n\n')[0]}</p>
                                <FlashcardDeck cards={JSON.parse(msg.content.split('\n\n')[1])} />
                              </div>
                            ) : (() => {
                              const diagramCode = extractMermaidBlock(msg.content)
                              if (!diagramCode) {
                                return <span className="whitespace-pre-wrap">{msg.content}</span>
                              }
                              const intro = diagramIntroText(msg.content)
                              return (
                                <div className="space-y-4 w-full max-w-full">
                                  <div className="flex flex-wrap items-center gap-3 bg-primary/10 w-fit px-4 py-2 rounded-2xl border border-primary/20">
                                    <Brain className="h-4 w-4 text-primary shrink-0" />
                                    <span className="text-primary font-black uppercase tracking-widest text-[10px]">
                                      Study mind map · tree flowchart
                                    </span>
                                  </div>
                                  {intro ? (
                                    <p className="text-sm font-semibold text-foreground/90 whitespace-pre-wrap normal-case leading-relaxed">
                                      {intro}
                                    </p>
                                  ) : null}
                                  <StudyDiagram code={diagramCode} />
                                  <p className="text-[10px] font-bold opacity-40 italic normal-case">
                                    Top → bottom: main idea at the top, branches below. Pinch or scroll horizontally on small screens.
                                  </p>
                                </div>
                              )
                            })()}
                          </div>
                          <span className="text-[9px] font-black uppercase tracking-widest opacity-30 mt-2 block">
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isSending && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-2xl bg-card border-2 border-border/50 flex items-center justify-center shadow-lg animate-bounce">
                          <Bot className="h-5 w-5 text-primary" />
                        </div>
                        <div className="p-5 rounded-[1.5rem] rounded-tl-none bg-muted/30 border-2 border-border/20">
                          <div className="flex gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-pulse" />
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-pulse [animation-delay:0.2s]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-pulse [animation-delay:0.4s]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Input Area */}
              <div className="p-6 lg:p-10 bg-gradient-to-t from-background via-background to-transparent relative z-10">
                <div className="max-w-4xl mx-auto">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-[2.5rem] blur-xl opacity-40 group-focus-within:opacity-100 transition-all duration-700" />
                    <div className="relative flex items-end gap-3 p-3 rounded-[2.5rem] bg-card border-2 border-white/20 shadow-2xl backdrop-blur-3xl ring-offset-background group-focus-within:border-primary/50 transition-all">
                      <textarea
                        rows={1}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Ask anything about your studies..."
                        className="flex-1 bg-transparent border-0 ring-0 focus:ring-0 text-base font-bold p-3 min-h-[48px] max-h-[200px] resize-none overflow-y-auto custom-scrollbar"
                      />
                      <Button
                        disabled={!message.trim() || isSending || message.length > 2000}
                        onClick={handleSendMessage}
                        className="h-12 w-12 rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-all shrink-0"
                      >
                        {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                    <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${message.length > 2000 ? 'text-destructive opacity-100' : 'opacity-40'}`}>
                      {message.length} / 2000 LIMIT
                    </p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-30 text-center">
                      Academic AI may occasionally provide inaccurate info. Verify important facts.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* New Chat Context Modal */}
      <Dialog open={showContextModal} onOpenChange={setShowContextModal}>
        <DialogContent className="sm:max-w-[500px] rounded-[3rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90">
          <DialogHeader className="p-6 pb-2">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary shadow-inner">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black tracking-tight">Choose Your Context</DialogTitle>
                <DialogDescription className="font-bold text-sm text-muted-foreground/60">
                  Tailor the AI's assistance to your specific materials.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 pt-2 space-y-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Context Type</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'none', label: 'General', icon: MessageSquare, color: 'primary' },
                  { id: 'course', label: 'Course', icon: BookOpen, color: 'blue-500' },
                  { id: 'assignment', label: 'Assignment', icon: FileText, color: 'orange-500' },
                ].map(type => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setSelectedType(type.id as any)
                      setSelectedId("")
                    }}
                    className={`flex flex-col items-center gap-3 p-5 rounded-[2rem] border-2 transition-all duration-300 ${selectedType === type.id
                      ? `border-primary bg-primary/5 shadow-xl shadow-primary/5 scale-105`
                      : 'border-border/50 hover:border-primary/20 bg-background'
                      }`}
                  >
                    <div className={`p-2.5 rounded-xl ${selectedType === type.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                      <type.icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedType !== 'none' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">
                  Select {selectedType === 'course' ? 'Course' : 'Assignment'}
                </label>
                <Select value={selectedId} onValueChange={setSelectedId}>
                  <SelectTrigger className="h-16 rounded-[1.5rem] border-2 px-6 font-black text-sm shadow-sm w-full overflow-hidden text-left">
                    <div className="truncate w-full pr-4">
                      <SelectValue placeholder={`Which ${selectedType}?`} />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2 shadow-2xl">
                    {selectedType === 'course' ? (
                      courses.map(c => (
                        <SelectItem key={c.id} value={c.id.toString()} className="font-bold p-3 rounded-xl max-w-[400px]">
                          <span className="truncate">{c.name.length > 45 ? c.name.substring(0, 30) + "..." : c.name}</span>
                        </SelectItem>
                      ))
                    ) : (
                      assignments.map(a => {
                        const fullTitle = `${a.title} (${a.course})`;
                        return (
                          <SelectItem key={a.id} value={a.id.toString()} className="font-bold p-3 rounded-xl max-w-[400px]">
                            <span className="truncate">{fullTitle.length > 45 ? fullTitle.substring(0, 30) + "..." : fullTitle}</span>
                          </SelectItem>
                        );
                      })
                    )}
                  </SelectContent>
                </Select>
              </motion.div>
            )}

            <Button
              onClick={handleStartNewChat}
              disabled={isLoading || (selectedType !== 'none' && !selectedId)}
              className="w-full h-16 rounded-[1.5rem] bg-gradient-to-r from-primary to-primary/80 text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:shadow-primary/40 active:scale-95 transition-all mt-4"
            >
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Initiate Chat"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-[400px] rounded-[2.5rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90">
          <DialogHeader className="p-4 flex flex-col items-center text-center">
            <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-4">
              <Trash2 className="h-8 w-8" />
            </div>
            <DialogTitle className="text-2xl font-black">Delete Conversation?</DialogTitle>
            <DialogDescription className="font-bold text-sm text-muted-foreground/60 mt-2">
              This action is permanent. All messages and AI context associated with this chat will be hard-deleted from our systems.
            </DialogDescription>
          </DialogHeader>

          <div className="p-4 grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              className="h-14 rounded-2xl border-2 font-black uppercase tracking-widest hover:bg-muted transition-all"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDeleteChat}
              className="h-14 rounded-2xl bg-destructive text-white font-black uppercase tracking-widest shadow-lg shadow-destructive/20 hover:bg-destructive/90 transition-all"
            >
              Hard Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Flashcard Generation Modal */}
      <Dialog open={showFlashcardModal} onOpenChange={setShowFlashcardModal}>
        <DialogContent className="sm:max-w-[450px] rounded-[3rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90">
          <DialogHeader className="p-6 pb-2">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 rounded-2xl bg-secondary/10 text-secondary shadow-inner">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black tracking-tight">AI Flashcards</DialogTitle>
                <DialogDescription className="font-bold text-sm text-muted-foreground/60">
                  How many cards should I generate from this context?
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 pt-2 space-y-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Number of Cards</label>
              <Select value={flashcardCount} onValueChange={setFlashcardCount}>
                <SelectTrigger className="h-16 rounded-[1.5rem] border-2 px-6 font-black text-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-2">
                  <SelectItem value="5" className="font-bold">5 Cards</SelectItem>
                  <SelectItem value="10" className="font-bold">10 Cards</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleGenerateFlashcards}
              disabled={isToolLoading}
              className="w-full h-16 rounded-[1.5rem] bg-secondary text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-secondary/30 hover:shadow-secondary/40 active:scale-95 transition-all"
            >
              {isToolLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Generate Cards"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(var(--primary-rgb, 255, 68, 0), 0.2);
          border-radius: 10px;
          transition: all 0.3s ease;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(var(--primary-rgb, 255, 68, 0), 0.5);
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 68, 0, 0.2) transparent;
        }
      `}</style>

    </div>
  )
}
