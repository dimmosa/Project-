"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { io, Socket } from "socket.io-client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import {
  MessageSquare,
  Send,
  Paperclip,
  Loader2,
  User,
  GraduationCap,
  Calendar,
  Clock,
  Video,
  MapPin,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  ChevronRight,
  Mic,
  Smile,
  Gift,
  Volume2,
  Trash2,
  StickyNote,
  Save,
  Info
} from "lucide-react"
import EmojiPicker, { Theme } from 'emoji-picker-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AdvisorChatGifPicker } from "@/components/advisor-chat-gif-picker"
import { extensionForBlobType, pickAudioMimeType } from "@/lib/voice-recording"
import { VoiceMessagePlayer } from "@/components/voice-message-player"

interface OfficeHourSlot {
  id: number
  title: string
  day: string
  startTime: string
  endTime: string
}

interface Advisor {
  id: number
  full_name: string
  department: string
  office: string
  phone: string
  bio: string
  officeHours?: OfficeHourSlot[]
}

function formatScheduleHm(hm: string) {
  const parts = hm.split(":").map((p) => parseInt(p, 10))
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return hm
  const d = new Date()
  d.setHours(parts[0], parts[1], 0, 0)
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

interface ChatRequest {
  id: number
  status: "pending" | "accepted" | "rejected"
}

interface Message {
  id: number
  sender_id: number
  message_type: string
  content: string
  attachment_url?: string
  metadata?: any
  created_at: string
}

export default function AdvisorChatPage() {
  const [advisor, setAdvisor] = useState<Advisor | null>(null)
  const [chatRequest, setChatRequest] = useState<ChatRequest | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [messageText, setMessageText] = useState("")

  // Meeting states
  const [showMeetingModal, setShowMeetingModal] = useState(false)
  const [meetingTopic, setMeetingTopic] = useState("")
  const [meetingMedium, setMeetingMedium] = useState("Google Meet")
  const [meetingDate, setMeetingDate] = useState("")
  const [meetingTime, setMeetingTime] = useState("")

  // Notes states
  const [showNotes, setShowNotes] = useState(false)
  const [chatNotes, setChatNotes] = useState("")
  const [meetingNotes, setMeetingNotes] = useState("")
  const [isSavingNotes, setIsSavingNotes] = useState(false)

  // Chat features states
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const audioChunks = useRef<Blob[]>([])
  const timerInterval = useRef<NodeJS.Timeout | null>(null)
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null)
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null)

  // File preview
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)

  const socket = useRef<Socket | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchStatus()
  }, [])

  useEffect(() => {
    if (chatRequest?.status === 'accepted') {
      fetchMessages()
      fetchNotes()
      const interval = setInterval(fetchMessages, 5000) // Poll every 5s
      return () => clearInterval(interval)
    }
  }, [chatRequest?.status])

  const isInitialLoad = useRef(true)

  useEffect(() => {
    const scrollToBottom = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollIntoView({
          behavior: isInitialLoad.current ? "auto" : "smooth"
        })
        isInitialLoad.current = false
      }
    }
    const timeoutId = setTimeout(scrollToBottom, 100)
    return () => clearTimeout(timeoutId)
  }, [messages])

  const fetchStatus = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/status`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setAdvisor({
          ...data.advisor,
          officeHours: Array.isArray(data.officeHours) ? data.officeHours : [],
        })
        setChatRequest(data.request)
      }
    } catch (err) {
      toast.error("Failed to load advisor status")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchMessages = async () => {
    if (!advisor) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/messages/${advisor.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setMessages(data)
        markAsRead()
      }
    } catch (err) { }
  }

  useEffect(() => {
    // Socket setup
    socket.current = io(process.env.NEXT_PUBLIC_API_URL || 'https://found-on-campus-backend.onrender.com')

    const token = localStorage.getItem("token")
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        socket.current.emit('join_room', payload.id)
      } catch (e) { }
    }

    socket.current.on('new_message', (msg) => {
      setMessages(prev => {
        if (prev.find(m => m.id === msg.id)) return prev
        return [...prev, msg]
      })
      if (msg.sender_id === advisor?.id) {
        markAsRead()
      }
    })

    return () => {
      socket.current?.disconnect()
    }
  }, [advisor?.id])

  const markAsRead = async () => {
    if (!advisor) return
    try {
      const token = localStorage.getItem("token")
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/mark-as-read/${advisor.id}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      })
    } catch (err) { }
  }

  const fetchNotes = async () => {
    if (!advisor) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/notes/${advisor.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setChatNotes(data.content || "")
        setMeetingNotes(data.meeting_notes || "")
      }
    } catch (err) { }
  }

  const handleSaveNotes = async () => {
    if (!advisor) return
    setIsSavingNotes(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/notes`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          targetId: advisor.id,
          content: chatNotes,
          meeting_notes: meetingNotes
        })
      })
      if (response.ok) {
        toast.success("Personal notes saved")
      }
    } catch (err) {
      toast.error("Failed to save notes")
    } finally {
      setIsSavingNotes(false)
    }
  }


  const sendAdvisorChat = async (type: string, content: unknown, metadata: unknown = null): Promise<boolean> => {
    if (!advisor) return false
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/send`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          receiverId: advisor.id,
          messageType: type,
          content,
          metadata
        })
      })
      if (response.ok) {
        if (type === "text") setMessageText("")
        fetchMessages()
        return true
      }
      let errMsg = "Failed to send message"
      try {
        const j = await response.json()
        if (j?.message) errMsg = j.message
      } catch (_) { /* ignore */ }
      toast.error(errMsg)
      return false
    } catch {
      toast.error("Failed to send message")
      return false
    }
  }

  const handleSendMessage = async (type = "text", content = messageText, metadata = null): Promise<boolean> => {
    if (type === "text" && !String(content || "").trim()) return false
    if (!advisor) return false

    setIsSending(true)
    try {
      return await sendAdvisorChat(type, content, metadata)
    } finally {
      setIsSending(false)
    }
  }

  const resolveVoicePlaybackUrl = (raw: string) => {
    const api = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "")
    if (!api || !raw.startsWith("https://found-on-campus-backend.onrender.com")) return raw
    return `${api}${raw.slice("https://found-on-campus-backend.onrender.com".length)}`
  }

  // Voice Recording
  const startRecording = async () => {
    if (typeof MediaRecorder === "undefined") {
      toast.error("Voice recording is not supported in this browser")
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = pickAudioMimeType()
      mediaRecorder.current = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream)
      audioChunks.current = []

      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.current.push(e.data)
      }

      mediaRecorder.current.onstop = () => {
        const rec = mediaRecorder.current
        const blobType = rec?.mimeType || mime || "audio/webm"
        const audioBlob = new Blob(audioChunks.current, { type: blobType })
        stream.getTracks().forEach((track) => track.stop())
        if (audioBlob.size < 80) {
          toast.error("Recording was empty — try again and speak closer to the mic")
          return
        }
        setVoiceBlob(audioBlob)
        setVoicePreviewUrl(URL.createObjectURL(audioBlob))
      }

      mediaRecorder.current.start(250)
      setIsRecording(true)
      setRecordingTime(0)
      timerInterval.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch {
      toast.error("Microphone access denied or unavailable")
    }
  }

  const stopRecording = () => {
    if (!mediaRecorder.current || !isRecording) return
    try {
      if (mediaRecorder.current.state === "recording") {
        mediaRecorder.current.requestData()
      }
    } catch {
      /* ignore */
    }
    mediaRecorder.current.stop()
    setIsRecording(false)
    if (timerInterval.current) clearInterval(timerInterval.current)
  }

  const clearVoiceDraft = () => {
    setVoicePreviewUrl((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev)
      return null
    })
    setVoiceBlob(null)
  }

  const uploadAndSendVoice = async (blob: Blob) => {
    if (blob.size < 80) {
      toast.error("Recording too short")
      return
    }
    setIsSending(true)
    try {
      const formData = new FormData()
      const ext = extensionForBlobType(blob.type || "audio/webm")
      formData.append("file", blob, `voice-message.${ext}`)

      const token = localStorage.getItem("token")
      const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })

      if (!uploadRes.ok) {
        let m = "Could not upload voice"
        try {
          const j = await uploadRes.json()
          if (j?.message) m = j.message
        } catch {
          /* ignore */
        }
        toast.error(m)
        return
      }

      const { url } = await uploadRes.json()
      const ok = await sendAdvisorChat("voice", url)
      if (ok) clearVoiceDraft()
    } catch {
      toast.error("Failed to upload voice message")
    } finally {
      setIsSending(false)
    }
  }

  const uploadAndSendFile = async (file: File) => {
    setIsSending(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const token = localStorage.getItem("token")
      const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })

      if (!uploadRes.ok) {
        toast.error("Could not upload file")
        return
      }

      const { url } = await uploadRes.json()
      const ok = await sendAdvisorChat("image", url)
      if (ok) {
        setPendingFile(null)
        setFilePreviewUrl(null)
      }
    } catch {
      toast.error("Failed to upload file")
    } finally {
      setIsSending(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleRequestMeeting = async () => {
    if (!meetingTopic || !meetingDate || !meetingTime) {
      toast.error("Please fill all meeting details")
      return
    }

    try {
      const token = localStorage.getItem("token")
      const scheduledAt = `${meetingDate}T${meetingTime}:00`
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/meetings/request`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          advisorId: advisor?.id,
          topic: meetingTopic,
          medium: meetingMedium,
          scheduledAt
        })
      })
      if (response.ok) {
        toast.success("Meeting request sent!")
        setShowMeetingModal(false)
        setMeetingTopic("")
        fetchMessages()
      }
    } catch (err) {
      toast.error("Failed to request meeting")
    }
  }

  if (isLoading && !advisor) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!advisor) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center">
        <div className="p-6 rounded-full bg-muted mb-6">
          <AlertCircle className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-black mb-2">Advisor Not Found</h2>
        <p className="text-muted-foreground max-w-md">
          Your department doesn't have an assigned advisor yet. Please contact the administration.
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background overflow-hidden">
      {/* Sidebar - Advisor Info & Actions */}
      <div className="w-80 border-r border-border/50 bg-muted/20 flex flex-col hidden lg:flex">
        <div className="p-6">
          <div className="relative mb-6">
            <div className="h-24 w-24 rounded-[2rem] bg-gradient-to-br from-primary to-secondary mx-auto flex items-center justify-center text-white text-3xl font-black shadow-xl">
              {advisor.full_name.charAt(0)}
            </div>
            <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-500 border-4 border-background" title="Advisor is Online" />
          </div>

          <div className="text-center mb-8">
            <h3 className="text-xl font-black tracking-tight">{advisor.full_name}</h3>
            <p className="text-xs font-black uppercase tracking-widest text-primary mt-1">{advisor.department} Advisor</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-card border border-border/50 space-y-3">
              <div className="flex items-start gap-3 text-xs font-bold text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span>{advisor.office?.trim() || "Office location not listed"}</span>
              </div>
              <div className="border-t border-border/40 pt-3 space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary/80">
                  <Calendar className="h-3 w-3 shrink-0" />
                  Office hours
                </div>
                {advisor.officeHours && advisor.officeHours.length > 0 ? (
                  <ul className="space-y-2.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                    {advisor.officeHours.map((slot) => (
                      <li key={slot.id} className="text-xs font-bold text-muted-foreground leading-snug">
                        <span className="text-foreground">{slot.day}</span>
                        {" · "}
                        <span className="tabular-nums">
                          {formatScheduleHm(slot.startTime)} – {formatScheduleHm(slot.endTime)}
                        </span>
                        {slot.title?.trim() ? (
                          <span className="block mt-0.5 text-[11px] font-semibold opacity-80">
                            {slot.title}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                    No weekly slots published yet. You can still message your advisor anytime.
                  </p>
                )}
              </div>
            </div>

            {chatRequest?.status === 'accepted' && (
              <Button
                onClick={() => setShowMeetingModal(true)}
                className="w-full h-14 rounded-2xl bg-primary text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
              >
                <Video className="mr-2 h-4 w-4" />
                Request Meeting
              </Button>
            )}
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-border/50 bg-card/30">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-30 text-center">
            Institutional Support Core
          </p>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-card/10 backdrop-blur-3xl overflow-hidden relative">
        <AnimatePresence mode="wait">
          {!advisor ? (
            <motion.div
              key="no-advisor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="h-20 w-20 rounded-[2rem] bg-muted text-muted-foreground flex items-center justify-center mb-6">
                <AlertCircle className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-black mb-4 tracking-tight">Departmental Advisor</h2>
              <p className="text-muted-foreground max-w-md mb-8 font-medium">
                No advisor has been assigned to your department yet. Please check back later or contact administration.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col min-h-0"
            >
              {/* Chat Header */}
              <div className="h-20 border-b border-border/40 bg-card/50 backdrop-blur-xl px-6 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center font-black lg:hidden">
                    {advisor.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight">{advisor.full_name}</h3>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Official Advisor</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={showNotes ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setShowNotes(!showNotes)}
                    className={`rounded-xl transition-all ${showNotes ? 'bg-primary/10 text-primary' : ''}`}
                  >
                    <StickyNote className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="h-5 w-5" /></Button>
                </div>
              </div>

              {advisor.officeHours && advisor.officeHours.length > 0 ? (
                <div className="lg:hidden border-b border-border/40 bg-muted/15 px-4 py-2.5">
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" />
                    Advisor office hours
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {advisor.officeHours.map((slot) => (
                      <Badge
                        key={slot.id}
                        variant="secondary"
                        className="text-[10px] font-bold px-2 py-0.5 rounded-lg max-w-full truncate"
                        title={`${slot.day} ${slot.startTime}–${slot.endTime}${slot.title ? ` · ${slot.title}` : ""}`}
                      >
                        {slot.day.slice(0, 3)} {formatScheduleHm(slot.startTime)}–{formatScheduleHm(slot.endTime)}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <div className="max-w-3xl mx-auto space-y-6">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender_id === advisor.id ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] ${msg.message_type === 'meeting_scheduled' || msg.message_type === 'meeting_request' ? 'w-full' : ''}`}>
                        {msg.message_type === 'text' ? (
                          <div className={`p-4 rounded-2xl shadow-sm border-2 ${msg.sender_id === advisor.id
                            ? 'bg-muted/30 border-border/20 rounded-tl-none'
                            : 'bg-primary/5 border-primary/20 rounded-tr-none'
                            }`}>
                            <p className="text-sm font-bold leading-relaxed">{msg.content}</p>
                            <span className="text-[9px] font-black uppercase opacity-30 mt-2 block">
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ) : (msg.message_type === 'meeting_request' || msg.message_type === 'meeting_scheduled') ? (
                          <div className={`p-6 rounded-[2rem] border-2 shadow-xl ${msg.message_type === 'meeting_scheduled' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30' : 'bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20'
                            }`}>
                            <div className="flex items-center gap-4 mb-4">
                              <div className={`p-3 rounded-2xl ${msg.message_type === 'meeting_scheduled' ? 'bg-green-500 text-white' : 'bg-primary text-white'}`}>
                                <Calendar className="h-6 w-6" />
                              </div>
                              <div>
                                <h4 className="font-black uppercase tracking-widest text-xs">
                                  {msg.message_type === 'meeting_scheduled' ? 'Meeting Scheduled' : 'Meeting Requested'}
                                </h4>
                                <p className="text-lg font-black">{msg.metadata?.topic}</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="flex items-center gap-2 text-sm font-bold">
                                <Clock className="h-4 w-4 text-primary" />
                                {new Date(msg.metadata?.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                              </div>
                              <div className="flex items-center gap-2 text-sm font-bold">
                                <Video className="h-4 w-4 text-primary" />
                                {msg.metadata?.medium}
                              </div>
                            </div>
                            {msg.metadata?.locationUrl && (
                              <div className="mt-4 p-3 rounded-xl bg-white/50 border border-green-500/20 flex items-center justify-between">
                                <span className="text-xs font-black uppercase tracking-widest opacity-60">Medium: {msg.metadata?.medium}</span>
                                <Button size="sm" className="bg-green-500 text-white font-black rounded-lg h-8" onClick={() => window.open(msg.metadata.locationUrl)}>Join Meeting</Button>
                              </div>
                            )}
                          </div>
                        ) : msg.message_type === 'voice' ? (
                          <div
                            className={`flex flex-col gap-1 ${msg.sender_id === advisor.id ? "items-start" : "items-end"}`}
                          >
                            <VoiceMessagePlayer
                              src={resolveVoicePlaybackUrl(msg.content)}
                              variant={msg.sender_id === advisor.id ? "received" : "sent"}
                            />
                            <span className="text-[9px] font-black uppercase text-muted-foreground/70">
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        ) : msg.message_type === 'image' ? (
                          <div className={`p-2 rounded-2xl shadow-sm border-2 overflow-hidden ${msg.sender_id === advisor?.id
                              ? 'bg-muted/30 border-border/20 rounded-tl-none'
                              : 'bg-primary/5 border-primary/20 rounded-tr-none'
                            }`}>
                            <img
                              src={msg.content}
                              alt="attachment"
                              className="max-w-full rounded-lg"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[9px] font-black uppercase opacity-30 mt-2 block px-2 pb-1">
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 opacity-40">
                      <div className="h-16 w-16 rounded-3xl bg-muted flex items-center justify-center mb-4">
                        <MessageSquare className="h-8 w-8" />
                      </div>
                      <p className="font-black uppercase tracking-widest text-xs">No messages yet</p>
                      <p className="text-[10px] font-bold mt-1">Start the conversation with your advisor</p>
                    </div>
                  )}
                  <div ref={scrollRef} className="h-4" />
                </div>
              </div>

              {/* Advanced Previews Overlay */}
              <AnimatePresence>
                {(voicePreviewUrl || filePreviewUrl) && (
                  <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="px-6 pb-2"
                  >
                    <div className="bg-card border-2 border-primary/20 rounded-[2rem] p-4 flex items-center justify-between shadow-2xl">
                      <div className="flex items-center gap-4 flex-1">
                        {voicePreviewUrl ? (
                          <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <VoiceMessagePlayer src={voicePreviewUrl} variant="sent" className="max-w-full" />
                            <span className="text-[10px] font-black uppercase text-[#8D817A]/80">Listen, then send</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-xl bg-muted overflow-hidden">
                              <img src={filePreviewUrl!} className="h-full w-full object-cover" />
                            </div>
                            <div>
                              <p className="text-xs font-black truncate max-w-[200px]">{pendingFile?.name}</p>
                              <p className="text-[10px] font-bold opacity-40 uppercase">Ready to send</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" className="rounded-full text-destructive hover:bg-destructive/10" onClick={() => {
                          clearVoiceDraft()
                          setPendingFile(null)
                          setFilePreviewUrl(null)
                        }}>
                          <Trash2 className="h-5 w-5" />
                        </Button>
                        <Button
                          size="icon"
                          className="rounded-full bg-primary text-white"
                          disabled={isSending}
                          onClick={() => {
                            if (voiceBlob) void uploadAndSendVoice(voiceBlob)
                            if (pendingFile) void uploadAndSendFile(pendingFile)
                          }}
                        >
                          <Send className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Input */}
              <div className="p-6 bg-gradient-to-t from-background to-transparent relative">
                <div className="max-w-3xl mx-auto flex items-end gap-3 p-3 rounded-[2rem] bg-card border-2 border-border/50 shadow-2xl">
                  <div className="flex gap-1 relative">
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted" onClick={() => fileInputRef.current?.click()}>
                      <Paperclip className="h-5 w-5" />
                    </Button>
                    {/* VOICE NOTE — commented out
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className={`rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-muted'}`}
                        onClick={isRecording ? stopRecording : startRecording}
                    >
                      <Mic className="h-5 w-5" />
                    </Button>
                    {isRecording && (
                        <div className="absolute -top-12 left-0 bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 shadow-lg">
                            <div className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                            {formatTime(recordingTime)}
                        </div>
                    )}
                   */}
                  </div>
                  <Input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    disabled={false}
                    className="border-0 focus-visible:ring-0 text-sm font-bold h-12"
                  />
                  <div className="flex gap-1 relative">
                    <div className="relative">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`rounded-full hover:bg-muted hidden sm:flex ${showEmojiPicker ? 'text-primary' : ''}`}
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      >
                        <Smile className="h-5 w-5" />
                      </Button>
                      {showEmojiPicker && (
                        <div className="absolute bottom-16 right-0 z-50 shadow-2xl rounded-2xl overflow-hidden border-2 border-border">
                          <EmojiPicker
                            onEmojiClick={(emojiData) => {
                              setMessageText(prev => prev + emojiData.emoji)
                              setShowEmojiPicker(false)
                            }}
                            theme={Theme.LIGHT}
                            width={300}
                            height={400}
                          />
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`rounded-full hover:bg-muted hidden sm:flex ${showGifPicker ? 'text-primary' : ''}`}
                      onClick={() => setShowGifPicker(!showGifPicker)}
                    >
                      <Gift className="h-5 w-5" />
                    </Button>
                    {showGifPicker && (
                      <AdvisorChatGifPicker
                        onClose={() => setShowGifPicker(false)}
                        onSelect={(url) => {
                          handleSendMessage("image", url)
                          setShowGifPicker(false)
                        }}
                      />
                    )}
                    <Button
                      onClick={() => handleSendMessage()}
                      disabled={!messageText.trim() || isSending || !!voicePreviewUrl || !!filePreviewUrl}
                      className="h-12 w-12 rounded-full bg-primary text-white shadow-lg shadow-primary/20"
                    >
                      <Send className="h-5 w-5" />
                    </Button>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setPendingFile(file)
                      setFilePreviewUrl(URL.createObjectURL(file))
                    }
                  }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Sidebar - Student Notes */}
        <AnimatePresence>
          {chatRequest?.status === 'accepted' && showNotes && (
            <motion.aside
              initial={{ x: 350, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 350, opacity: 0 }}
              className="absolute right-0 top-0 bottom-0 w-80 border-l border-border/50 bg-card/80 backdrop-blur-2xl flex flex-col z-30 shadow-2xl"
            >
              <div className="p-6 border-b border-border/40 flex items-center justify-between">
                <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                  <StickyNote className="h-4 w-4 text-primary" />
                  Personal Study Notes
                </h3>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setShowNotes(false)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-6 space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Advisor Guidance Notes</label>
                    <textarea
                      value={chatNotes}
                      onChange={(e) => setChatNotes(e.target.value)}
                      placeholder="Write down important tips or advice from your advisor..."
                      className="w-full h-40 rounded-2xl bg-muted/30 border-2 border-border/50 p-4 text-sm font-bold focus:border-primary/50 outline-none resize-none transition-all"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">My Meeting Goals</label>
                    <textarea
                      value={meetingNotes}
                      onChange={(e) => setMeetingNotes(e.target.value)}
                      placeholder="List things you want to ask in the next meeting..."
                      className="w-full h-60 rounded-2xl bg-muted/30 border-2 border-border/50 p-4 text-sm font-bold focus:border-primary/50 outline-none resize-none transition-all"
                    />
                  </div>

                  <Button
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20"
                  >
                    {isSavingNotes ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save My Notes
                  </Button>
                </div>
              </ScrollArea>

              <div className="p-6 bg-muted/10 border-t border-border/40">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Private Student Space</span>
                </div>
                <p className="text-[9px] font-bold text-muted-foreground italic leading-relaxed">
                  These notes are only visible to you. Your advisor cannot see what you write here.
                </p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Meeting Request Modal */}
      <Dialog open={showMeetingModal} onOpenChange={setShowMeetingModal}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] border-2 shadow-3xl bg-card">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">Request Formal Meeting</DialogTitle>
            <DialogDescription className="font-bold">
              Propose a start time for an academic session. Meetings are always <span className="text-foreground">30 minutes</span> long.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Meeting Topic</label>
              <Input
                value={meetingTopic}
                onChange={(e) => setMeetingTopic(e.target.value)}
                placeholder="e.g. Final Year Project Discussion"
                className="h-12 rounded-xl border-2 font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Date</label>
                <Input type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="h-12 rounded-xl border-2" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Start time</label>
                <Input type="time" value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} className="h-12 rounded-xl border-2" />
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl border-2 border-primary/15 bg-primary/5 p-4 text-sm font-semibold text-muted-foreground">
              <Info className="h-5 w-5 shrink-0 text-primary mt-0.5" />
              <p>
                The slot you pick is the <span className="text-foreground">start</span>. Your advisor sees a <span className="text-foreground">30-minute</span> block on both calendars after they approve.
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Medium / Platform</label>
              <Select value={meetingMedium} onValueChange={setMeetingMedium}>
                <SelectTrigger className="h-12 rounded-xl border-2 font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 shadow-xl">
                  <SelectItem value="Google Meet" className="font-bold">Google Meet</SelectItem>
                  <SelectItem value="Zoom" className="font-bold">Zoom</SelectItem>
                  <SelectItem value="In-office" className="font-bold">In-office</SelectItem>
                  <SelectItem value="Phone Call" className="font-bold">Phone Call</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleRequestMeeting} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl">
              Send Meeting Proposal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
