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
  CheckCircle2,
  Video,
  Clock,
  Calendar,
  Search,
  MoreVertical,
  AlertCircle,
  ArrowRight,
  Plus,
  Smile,
  Mic,
  StickyNote,
  Save,
  ChevronRight,
  Gift,
  Volume2,
  Trash2,
  Megaphone,
  Check,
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

interface ChatListItem {
  student_id: number
  student_name: string
  student_email: string
  last_message?: string
  last_message_type?: string
  last_message_time?: string
  unread_count: number
}

interface PendingRequest {
  id: number
  student_id: number
  student_name: string
  student_email: string
  created_at: string
}

interface Message {
  id: number
  sender_id: number
  message_type: string
  content: string
  metadata?: any
  created_at: string
}

export default function AdvisorStudentChatsPage() {
  const [chats, setChats] = useState<ChatListItem[]>([])
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([])
  const [activeStudentId, setActiveStudentId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageText, setMessageText] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<"all" | "unread">("all")

  // Meeting states
  const [showDirectMeetingModal, setShowDirectMeetingModal] = useState(false)
  const [meetingTopic, setMeetingTopic] = useState("")
  const [meetingMedium, setMeetingMedium] = useState("Google Meet")
  const [meetingDate, setMeetingDate] = useState("")
  const [meetingTime, setMeetingTime] = useState("")
  const [meetingUrl, setMeetingUrl] = useState("")

  // Broadcast states
  const [showBroadcastModal, setShowBroadcastModal] = useState(false)
  const [broadcastMessage, setBroadcastMessage] = useState("")
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([])
  const [isBroadcasting, setIsBroadcasting] = useState(false)

  // Notes states
  const [showNotes, setShowNotes] = useState(false)
  const [chatNotes, setChatNotes] = useState("")
  const [meetingNotes, setMeetingNotes] = useState("")
  const [isSavingNotes, setIsSavingNotes] = useState(false)

  // Chat features states
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const audioChunks = useRef<Blob[]>([])
  const timerInterval = useRef<NodeJS.Timeout | null>(null)
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null)
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null)

  // File preview
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)

  // Meeting Response Confirmation
  const [showResponseConfirm, setShowResponseConfirm] = useState(false)
  const [pendingResponse, setPendingResponse] = useState<{ id: number, action: 'accepted' | 'declined' } | null>(null)

  const socket = useRef<Socket | null>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (activeStudentId) {
      fetchMessages()
      fetchNotes()
      const interval = setInterval(fetchMessages, 5000)
      return () => clearInterval(interval)
    }
  }, [activeStudentId])

  const lastStudentId = useRef<number | null>(null)
  useEffect(() => {
    const scrollToBottom = () => {
      if (scrollRef.current) {
        const isNewStudent = activeStudentId !== lastStudentId.current
        scrollRef.current.scrollIntoView({ behavior: isNewStudent ? "auto" : "smooth" })
        lastStudentId.current = activeStudentId
      }
    }
    const timeoutId = setTimeout(scrollToBottom, 150)
    return () => clearTimeout(timeoutId)
  }, [messages, activeStudentId])

  const fetchInitialData = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const [chatsRes, requestsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/chat-list`, { headers: { "Authorization": `Bearer ${token}` } }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/pending-requests`, { headers: { "Authorization": `Bearer ${token}` } })
      ])
      
      if (chatsRes.ok) setChats(await chatsRes.json())
      if (requestsRes.ok) setPendingRequests(await requestsRes.json())
    } catch (err) {
      toast.error("Failed to load data")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Socket setup
    socket.current = io(process.env.NEXT_PUBLIC_API_URL || 'https://found-on-campus-backend.onrender.com')
    
    const token = localStorage.getItem("token")
    let currentUserId: number | null = null
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]))
            currentUserId = payload.id
            socket.current.emit('join_room', payload.id)
        } catch (e) {}
    }

    socket.current.on('new_message', (msg) => {
        // Update messages if currently viewing this student
        if (msg.student_id === activeStudentId) {
            setMessages(prev => {
                if (prev.find(m => m.id === msg.id)) return prev
                return [...prev, msg]
            })
            if (msg.sender_id !== currentUserId) {
                markAsRead(msg.student_id)
            }
        }
        
        // Always update chat list to show unread counts/last message
        setChats(prev => prev.map(chat => {
            if (chat.student_id === msg.student_id) {
                return {
                    ...chat,
                    last_message: msg.content,
                    last_message_type: msg.message_type,
                    last_message_time: msg.created_at,
                    unread_count: (chat.student_id === activeStudentId) ? 0 : (chat.unread_count + (msg.sender_id === msg.student_id ? 1 : 0))
                }
            }
            return chat
        }))
    })

    return () => {
        socket.current?.disconnect()
    }
  }, [activeStudentId])

  const markAsRead = async (studentId: number) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/mark-as-read/${studentId}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      })
      
      // Update local state to clear unread count
      setChats(prev => prev.map(chat => 
        chat.student_id === studentId ? { ...chat, unread_count: 0 } : chat
      ))
      if (res.ok) {
        window.dispatchEvent(new Event("advisor-refresh-counts"))
      }
    } catch (err) {}
  }

  const fetchMessages = async () => {
    if (!activeStudentId) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/messages/${activeStudentId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setMessages(data)
    } catch (err) {}
  }

  const fetchNotes = async () => {
    if (!activeStudentId) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/notes/${activeStudentId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setChatNotes(data.content || "")
        setMeetingNotes(data.meeting_notes || "")
      }
    } catch (err) {}
  }

  const handleSaveNotes = async () => {
    if (!activeStudentId) return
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
          targetId: activeStudentId,
          content: chatNotes,
          meeting_notes: meetingNotes
        })
      })
      if (response.ok) {
        toast.success("Notes saved successfully")
      }
    } catch (err) {
      toast.error("Failed to save notes")
    } finally {
      setIsSavingNotes(false)
    }
  }

  const handleRespondToRequest = async (requestId: number, status: 'accepted' | 'rejected') => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/respond`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ requestId, status })
      })
      if (response.ok) {
        toast.success(`Request ${status}`)
        fetchInitialData()
      }
    } catch (err) {
      toast.error("Failed to respond to request")
    }
  }

  const sendAdvisorChat = async (type: string, content: unknown, metadata: unknown = null): Promise<boolean> => {
    if (!activeStudentId) return false
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/send`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          receiverId: activeStudentId,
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
    if (!activeStudentId) return false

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

  const handleScheduleDirectMeeting = async () => {
    if (!meetingTopic || !meetingDate || !meetingTime) {
      toast.error("Please fill required fields")
      return
    }

    try {
      const token = localStorage.getItem("token")
      const scheduledAt = `${meetingDate}T${meetingTime}:00`
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/meetings/schedule-direct`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          studentId: activeStudentId,
          topic: meetingTopic,
          medium: meetingMedium,
          scheduledAt,
          locationUrl: meetingUrl
        })
      })
      if (response.ok) {
        toast.success("Meeting scheduled directly!")
        setShowDirectMeetingModal(false)
        fetchMessages()
      }
    } catch (err) {
      toast.error("Failed to schedule meeting")
    }
  }

  const triggerMeetingResponse = (meetingId: number, status: 'accepted' | 'declined') => {
    setPendingResponse({ id: meetingId, action: status })
    setShowResponseConfirm(true)
  }

  const handleRespondToMeeting = async () => {
    if (!pendingResponse) return
    const { id: meetingId, action: status } = pendingResponse
    setShowResponseConfirm(false)
    
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/meetings/respond`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ meetingId, status })
      })
      if (response.ok) {
        toast.success(`Meeting ${status}`)
        fetchMessages() // Refresh to show scheduled card
      }
    } catch (err) {
      toast.error("Failed to respond to meeting")
    }
  }

  const handleSendBroadcast = async () => {
    if (!broadcastMessage.trim()) {
      toast.error("Please enter a message")
      return
    }
    if (selectedStudentIds.length === 0) {
      toast.error("Please select at least one student")
      return
    }

    setIsBroadcasting(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/advisor-chat/broadcast`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          receiverIds: selectedStudentIds,
          content: broadcastMessage
        })
      })
      if (response.ok) {
        toast.success(`Broadcast sent to ${selectedStudentIds.length} students`)
        setShowBroadcastModal(false)
        setBroadcastMessage("")
        setSelectedStudentIds([])
        fetchInitialData() // Refresh sidebar snippets
      }
    } catch (err) {
      toast.error("Failed to send broadcast")
    } finally {
      setIsBroadcasting(false)
    }
  }

  const activeStudent = chats.find(c => c.student_id === activeStudentId)

  const renderLastMessage = (chat: ChatListItem) => {
    if (!chat.last_message) return "Start a conversation..."
    
    // Explicit type checks
    if (chat.last_message_type === 'image') return "🖼️ Sent an image"
    if (chat.last_message_type === 'voice') return "🎤 Voice message"
    if (chat.last_message_type === 'meeting_request') return "📅 Meeting request"
    if (chat.last_message_type === 'meeting_scheduled') return "✅ Meeting confirmed"

    // Fallback: Manually detect URLs if type is missing or 'text'
    if (chat.last_message.startsWith('http')) {
        if (chat.last_message.includes('giphy') || chat.last_message.includes('.gif')) return "🖼️ Sent a GIF"
        if (chat.last_message.includes('voice') || chat.last_message.includes('.webm')) return "🎤 Voice message"
        return "🖼️ Sent an attachment"
    }
    
    const content = chat.last_message
    return content.length > 35 ? content.slice(0, 35) + "..." : content
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background overflow-hidden">
      {/* Sidebar - Chat List & Requests */}
      <div className="w-96 border-r border-border/50 bg-muted/10 flex flex-col hidden lg:flex">

        {/* Search & Tabs */}
        <div className="p-6 border-b border-border/50">
          <div className="relative group mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search conversations..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 rounded-xl border-2 bg-background/50 focus:ring-4 focus:ring-primary/10 transition-all font-bold text-sm"
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2">
                <Badge 
                    variant={filterType === 'all' ? 'secondary' : 'outline'} 
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${filterType === 'all' ? '' : 'opacity-40'}`}
                >
                    All Messages
                </Badge>
                <Badge 
                    variant={filterType === 'unread' ? 'secondary' : 'outline'} 
                    onClick={() => setFilterType('unread')}
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all ${filterType === 'unread' ? '' : 'opacity-40'}`}
                >
                    Unread
                </Badge>
            </div>
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setShowBroadcastModal(true)}
                className="h-8 w-8 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"
                title="Broadcast Message"
            >
                <Megaphone className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Chat List */}
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-1">
            {chats
                .filter(c => c.student_name.toLowerCase().includes(searchQuery.toLowerCase()))
                .filter(c => filterType === 'all' || c.unread_count > 0)
                .map(chat => (
              <div 
                key={chat.student_id}
                onClick={() => {
                  setActiveStudentId(chat.student_id)
                  if (chat.unread_count > 0) {
                    markAsRead(chat.student_id)
                  }
                }}
                className={`group relative p-4 rounded-2xl cursor-pointer transition-all border-2 ${activeStudentId === chat.student_id 
                  ? 'bg-primary/5 border-primary/20 shadow-sm' 
                  : 'border-transparent hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center font-black text-primary shadow-inner">
                    {chat.student_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-black text-sm uppercase tracking-tight truncate">{chat.student_name}</h3>
                      <span className="text-[9px] font-bold opacity-30">
                        {chat.last_message_time ? new Date(chat.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold text-muted-foreground truncate opacity-60">
                        {renderLastMessage(chat)}
                      </p>
                      {chat.unread_count > 0 && (
                        <Badge className="h-5 min-w-[20px] rounded-full bg-primary text-white text-[9px] font-black border-0 flex items-center justify-center p-0">
                          {chat.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {activeStudentId === chat.student_id && (
                    <motion.div layoutId="active-indicator" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-1 bg-primary rounded-full shadow-lg shadow-primary/40" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-card/10 backdrop-blur-3xl overflow-hidden relative">
        <AnimatePresence mode="wait">
          {!activeStudentId ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="p-8 rounded-[3rem] bg-muted/20 text-muted-foreground mb-8">
                <MessageSquare className="h-16 w-16 opacity-20" />
              </div>
              <h2 className="text-4xl font-black mb-4 tracking-tight">Academic Communications</h2>
              <p className="text-muted-foreground max-w-sm font-medium leading-relaxed mb-8">
                Select a student from your advising roster to view history, provide guidance, or schedule a formal meeting.
              </p>
              <div className="flex gap-4">
                <div className="p-4 rounded-2xl bg-card border-2 border-border/50">
                  <p className="text-2xl font-black text-primary">{chats.length}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Active Students</p>
                </div>
                <div className="p-4 rounded-2xl bg-card border-2 border-border/50">
                  <p className="text-2xl font-black text-secondary">{pendingRequests.length}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40">New Requests</p>
                </div>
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
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black">
                    {activeStudent?.student_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight">{activeStudent?.student_name}</h3>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-blue-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Registered Student • {activeStudent?.student_email}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    onClick={() => setShowDirectMeetingModal(true)}
                    variant="outline" 
                    className="rounded-xl border-2 border-primary/30 text-primary font-black uppercase text-[10px] tracking-widest h-10 hover:bg-primary/5 shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5 mr-2" />
                    Schedule Meeting
                  </Button>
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

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 lg:p-12">
                <div className="max-w-4xl mx-auto space-y-8">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender_id === activeStudentId ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[75%] ${msg.message_type === 'meeting_scheduled' || msg.message_type === 'meeting_request' ? 'w-full' : ''}`}>
                        {msg.message_type === 'text' ? (
                          <div className={`p-5 rounded-[1.8rem] shadow-sm border-2 ${
                            msg.sender_id === activeStudentId 
                            ? 'bg-muted/30 border-border/20 rounded-tl-none' 
                            : 'bg-primary/5 border-primary/20 rounded-tr-none'
                          }`}>
                            <p className="text-sm font-bold leading-relaxed">{msg.content}</p>
                            <span className="text-[9px] font-black uppercase opacity-30 mt-2 block">
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ) : (msg.message_type === 'meeting_request' || msg.message_type === 'meeting_scheduled') ? (
                          <div className={`p-8 rounded-[2.5rem] border-2 shadow-2xl ${
                            msg.message_type === 'meeting_scheduled' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30' : 'bg-card border-border/50'
                          }`}>
                            <div className="flex items-center gap-5 mb-6">
                              <div className={`h-14 w-14 rounded-3xl flex items-center justify-center shadow-xl ${msg.message_type === 'meeting_scheduled' ? 'bg-green-500 text-white' : 'bg-primary/20 text-primary'}`}>
                                <Calendar className="h-7 w-7" />
                              </div>
                              <div>
                                <h4 className="font-black uppercase tracking-[0.2em] text-[10px] opacity-60">
                                  {msg.message_type === 'meeting_scheduled' ? 'Confirmed Appointment' : 'Appointment Request'}
                                </h4>
                                <p className="text-2xl font-black">{msg.metadata?.topic}</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-8 mb-6">
                              <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Time & Date</p>
                                <div className="flex items-center gap-3 font-black text-sm">
                                  <Clock className="h-4 w-4 text-primary" />
                                  {new Date(msg.metadata?.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Platform</p>
                                <div className="flex items-center gap-3 font-black text-sm">
                                  <Video className="h-4 w-4 text-primary" />
                                  {msg.metadata?.medium}
                                </div>
                              </div>
                            </div>

                            {msg.message_type === 'meeting_request' && !msg.metadata?.is_responded && (
                                <div className="flex gap-4">
                                    <Button 
                                        onClick={() => triggerMeetingResponse(msg.metadata.meetingId, 'accepted')}
                                        className="flex-1 h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl"
                                    >
                                        Approve
                                    </Button>
                                    <Button 
                                        onClick={() => triggerMeetingResponse(msg.metadata.meetingId, 'declined')}
                                        variant="outline" 
                                        className="h-14 rounded-2xl border-2 font-black uppercase tracking-widest"
                                    >
                                        Decline
                                    </Button>
                                </div>
                            )}

                            {msg.metadata?.locationUrl && (
                                <Button className="w-full h-14 rounded-2xl bg-green-500 text-white font-black uppercase tracking-widest shadow-xl" onClick={() => window.open(msg.metadata.locationUrl)}>
                                    Join Digital Session
                                </Button>
                            )}
                          </div>
                        ) : msg.message_type === 'voice' ? (
                            <div
                              className={`flex flex-col gap-1 ${msg.sender_id === activeStudentId ? "items-start" : "items-end"}`}
                            >
                              <VoiceMessagePlayer
                                src={resolveVoicePlaybackUrl(msg.content)}
                                variant={msg.sender_id === activeStudentId ? "received" : "sent"}
                              />
                              <span className="text-[9px] font-black uppercase text-muted-foreground/70">
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                        ) : msg.message_type === 'image' ? (
                            <div className={`p-2 rounded-2xl shadow-sm border-2 overflow-hidden ${
                                msg.sender_id === activeStudentId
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
                        <p className="text-[10px] font-bold mt-1">Start providing guidance to this student</p>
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
                        className="px-8 pb-4"
                    >
                        <div className="bg-card border-2 border-primary/20 rounded-[2.5rem] p-6 flex items-center justify-between shadow-3xl backdrop-blur-xl">
                            <div className="flex items-center gap-6 flex-1">
                                {voicePreviewUrl ? (
                                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                                      <VoiceMessagePlayer src={voicePreviewUrl} variant="sent" className="max-w-full" />
                                      <span className="text-[12px] font-black uppercase text-[#8D817A]/80">Listen, then send</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-4">
                                        <div className="h-16 w-16 rounded-2xl bg-muted overflow-hidden border-2 border-border/50">
                                            <img src={filePreviewUrl!} className="h-full w-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black truncate max-w-[300px]">{pendingFile?.name}</p>
                                            <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mt-1">Attachment ready for transfer</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-4">
                                <Button size="icon" variant="ghost" className="h-14 w-14 rounded-full text-destructive hover:bg-destructive/10" onClick={() => {
                                    clearVoiceDraft()
                                    setPendingFile(null)
                                    setFilePreviewUrl(null)
                                }}>
                                    <Trash2 className="h-6 w-6" />
                                </Button>
                                <Button
                                  size="icon"
                                  className="h-14 w-14 rounded-full bg-primary text-white shadow-xl shadow-primary/20"
                                  disabled={isSending}
                                  onClick={() => {
                                    if (voiceBlob) void uploadAndSendVoice(voiceBlob)
                                    if (pendingFile) void uploadAndSendFile(pendingFile)
                                  }}
                                >
                                    <Send className="h-6 w-6" />
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
              </AnimatePresence>

              {/* Input */}
              <div className="p-8 bg-gradient-to-t from-background via-background to-transparent relative z-10">
                <div className="max-w-4xl mx-auto flex items-end gap-4 p-4 rounded-[2.5rem] bg-card border-2 border-border/40 shadow-2xl backdrop-blur-3xl transition-all focus-within:border-primary/50">
                  <div className="flex gap-2 mb-1 relative">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-muted transition-colors" onClick={() => fileInputRef.current?.click()}>
                      <Paperclip className="h-5 w-5" />
                    </Button>
                    {/* VOICE NOTE — commented out
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className={`h-10 w-10 rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-muted'}`}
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
                  <textarea
                    rows={1}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                    placeholder={`Provide guidance to ${activeStudent?.student_name}...`}
                    disabled={false}
                    className="flex-1 bg-transparent border-0 ring-0 focus:ring-0 text-base font-bold p-2 min-h-[44px] max-h-[150px] resize-none overflow-y-auto custom-scrollbar"
                  />
                  <div className="flex gap-2 mb-1 relative">
                    <div className="relative">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className={`h-10 w-10 rounded-full hover:bg-muted hidden sm:flex transition-colors ${showEmojiPicker ? 'text-primary' : ''}`}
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
                        className={`h-10 w-10 rounded-full hover:bg-muted hidden sm:flex transition-colors ${showGifPicker ? 'text-primary' : ''}`}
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
                      className="h-12 w-12 rounded-full bg-primary text-white shadow-xl shadow-primary/20 flex items-center justify-center transition-all active:scale-95"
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

        {/* Right Sidebar - Notes */}
        <AnimatePresence>
          {activeStudentId && showNotes && (
            <motion.aside
              initial={{ x: 350, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 350, opacity: 0 }}
              className="absolute right-0 top-0 bottom-0 w-80 border-l border-border/50 bg-card/80 backdrop-blur-2xl flex flex-col z-30 shadow-2xl"
            >
              <div className="p-6 border-b border-border/40 flex items-center justify-between">
                <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                  <StickyNote className="h-4 w-4 text-primary" />
                  Advisor Workspace
                </h3>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setShowNotes(false)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-6 space-y-8">
                  {/* Chat Overview Notes */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Student Progress Notes</label>
                    </div>
                    <textarea
                      value={chatNotes}
                      onChange={(e) => setChatNotes(e.target.value)}
                      placeholder="Add observations about student's general progress..."
                      className="w-full h-40 rounded-2xl bg-muted/30 border-2 border-border/50 p-4 text-sm font-bold focus:border-primary/50 outline-none resize-none transition-all"
                    />
                  </div>

                  {/* Meeting Discussion Notes */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Last Meeting Discussion</label>
                    </div>
                    <textarea
                      value={meetingNotes}
                      onChange={(e) => setMeetingNotes(e.target.value)}
                      placeholder="Summarize key points discussed in the last session..."
                      className="w-full h-60 rounded-2xl bg-muted/30 border-2 border-border/50 p-4 text-sm font-bold focus:border-primary/50 outline-none resize-none transition-all"
                    />
                  </div>

                  <Button 
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20"
                  >
                    {isSavingNotes ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Workspace
                  </Button>
                </div>
              </ScrollArea>
              
              <div className="p-6 bg-muted/10 border-t border-border/40">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Private Advisor Context</span>
                </div>
                <p className="text-[9px] font-bold text-muted-foreground italic leading-relaxed">
                  These notes are only visible to you and other authorized staff. The student cannot see this section.
                </p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Direct Meeting Modal */}
      <Dialog open={showDirectMeetingModal} onOpenChange={setShowDirectMeetingModal}>
        <DialogContent className="sm:max-w-[550px] rounded-[3rem] border-2 shadow-3xl bg-card">
          <DialogHeader className="p-2">
            <DialogTitle className="text-3xl font-black tracking-tight">Schedule Formal Session</DialogTitle>
            <DialogDescription className="font-bold">
              Define date and <span className="text-foreground">start time</span>. Each meeting is <span className="text-foreground">30 minutes</span> and appears on your calendar and the student&apos;s after you confirm.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Meeting Objectives</label>
              <Input value={meetingTopic} onChange={(e) => setMeetingTopic(e.target.value)} placeholder="e.g. Degree Audit & Career Mapping" className="h-14 rounded-2xl border-2 font-black text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Date</label>
                <Input type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="h-14 rounded-2xl border-2 font-black" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Start time (30 min slot)</label>
                <Input type="time" value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} className="h-14 rounded-2xl border-2 font-black" />
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl border-2 border-primary/15 bg-primary/5 p-4 text-sm font-semibold text-muted-foreground">
              <Info className="h-5 w-5 shrink-0 text-primary mt-0.5" />
              <p>
                Calendar blocks run from start time through the next <span className="text-foreground">30 minutes</span> for you and the student.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Session Medium</label>
                <Select value={meetingMedium} onValueChange={setMeetingMedium}>
                    <SelectTrigger className="h-14 rounded-2xl border-2 font-black text-sm">
                    <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-2 shadow-2xl">
                    <SelectItem value="Google Meet" className="font-bold">Google Meet</SelectItem>
                    <SelectItem value="Zoom" className="font-bold">Zoom</SelectItem>
                    <SelectItem value="In-office" className="font-bold">In-office</SelectItem>
                    </SelectContent>
                </Select>
                </div>
                <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Meeting URL / Link</label>
                    <Input value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="Optional link" className="h-14 rounded-2xl border-2 font-black text-sm" />
                </div>
            </div>
          </div>
          <DialogFooter className="p-2 pt-0">
            <Button onClick={handleScheduleDirectMeeting} className="w-full h-16 rounded-[1.5rem] bg-gradient-to-r from-primary to-secondary text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
              Initialize Official Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Broadcast Message Modal */}
      <Dialog open={showBroadcastModal} onOpenChange={setShowBroadcastModal}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] border-2 shadow-2xl p-0 overflow-hidden">
          <DialogHeader className="p-8 pb-4 bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="flex items-center gap-4 mb-2">
                <div className="h-12 w-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                    <Megaphone className="h-6 w-6" />
                </div>
                <div>
                    <DialogTitle className="text-2xl font-black tracking-tight">Broadcast Message</DialogTitle>
                    <DialogDescription className="font-bold opacity-60">Send a priority message to multiple students.</DialogDescription>
                </div>
            </div>
          </DialogHeader>
          <div className="p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Select Recipients</label>
                <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                        if (selectedStudentIds.length === chats.length) setSelectedStudentIds([])
                        else setSelectedStudentIds(chats.map(c => c.student_id))
                    }}
                    className="h-6 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5"
                >
                    {selectedStudentIds.length === chats.length ? "Deselect All" : "Select All Students"}
                </Button>
              </div>
              <ScrollArea className="h-40 rounded-2xl border-2 border-border/50 p-2 bg-muted/20">
                <div className="space-y-1">
                    {chats.map(chat => (
                        <div 
                            key={chat.student_id} 
                            onClick={() => {
                                if (selectedStudentIds.includes(chat.student_id)) {
                                    setSelectedStudentIds(prev => prev.filter(id => id !== chat.student_id))
                                } else {
                                    setSelectedStudentIds(prev => [...prev, chat.student_id])
                                }
                            }}
                            className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                                selectedStudentIds.includes(chat.student_id) 
                                ? 'bg-primary/10 border-primary/20 ring-1 ring-primary/20' 
                                : 'hover:bg-muted/50'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-[10px] font-black">
                                    {chat.student_name.charAt(0)}
                                </div>
                                <span className="text-sm font-black tracking-tight">{chat.student_name}</span>
                            </div>
                            {selectedStudentIds.includes(chat.student_id) && <Check className="h-4 w-4 text-primary" />}
                        </div>
                    ))}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-1">Your Broadcast Message</label>
              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full h-32 rounded-2xl bg-muted/20 border-2 border-border/50 p-4 text-sm font-bold focus:border-primary/50 outline-none resize-none transition-all"
              />
            </div>
          </div>
          <DialogFooter className="p-8 pt-0">
            <Button 
                onClick={handleSendBroadcast} 
                disabled={isBroadcasting}
                className="w-full h-16 rounded-[1.5rem] bg-primary text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
            >
              {isBroadcasting ? <Loader2 className="h-6 w-6 animate-spin" /> : "Transmit to All Selected"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Meeting Response Confirmation Modal */}
      <Dialog open={showResponseConfirm} onOpenChange={setShowResponseConfirm}>
        <DialogContent className="sm:max-w-[400px] rounded-[2rem] border-2 shadow-2xl">
          <DialogHeader className="items-center text-center">
            <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 ${
              pendingResponse?.action === 'accepted' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
            }`}>
              {pendingResponse?.action === 'accepted' ? <CheckCircle2 className="h-8 w-8" /> : <AlertCircle className="h-8 w-8" />}
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight">
              {pendingResponse?.action === 'accepted' ? 'Approve Meeting?' : 'Decline Meeting?'}
            </DialogTitle>
            <DialogDescription className="font-medium text-muted-foreground pt-2">
              {pendingResponse?.action === 'accepted' 
                ? "Are you sure you want to approve this meeting request? This will block the slot on your calendar."
                : "Are you sure you want to decline this request? The student will be notified."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowResponseConfirm(false)}
              className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs border-2"
            >
              Back
            </Button>
            <Button
              type="button"
              onClick={handleRespondToMeeting}
              className={`flex-1 rounded-xl h-12 text-white font-bold uppercase tracking-widest text-xs shadow-lg ${
                pendingResponse?.action === 'accepted' 
                ? 'bg-green-500 hover:bg-green-600 shadow-green-500/20' 
                : 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
              }`}
            >
              {pendingResponse?.action === 'accepted' ? 'Yes, Approve' : 'Yes, Decline'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
