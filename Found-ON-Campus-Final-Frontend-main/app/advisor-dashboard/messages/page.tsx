"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import {
    MessageSquare,
    Send,
    Paperclip,
    Search,
    MoreVertical,
    Lock,
    Unlock,
    Check,
    CheckCheck,
    Clock,
} from "lucide-react"

interface Message {
    id: string
    senderId: string
    text: string
    timestamp: string
    read: boolean
}

interface Conversation {
    id: string
    studentId: string
    studentName: string
    studentAvatar: string
    studentEmail: string
    lastMessage: string
    lastMessageTime: string
    unreadCount: number
    isLocked?: boolean
    messages: Message[]
}

const MOCK_CONVERSATIONS: Conversation[] = [
    {
        id: "1",
        studentId: "1",
        studentName: "John Smith",
        studentAvatar: "https://i.pravatar.cc/150?img=4",
        studentEmail: "john.s@university.edu",
        lastMessage: "Thank you for the advice!",
        lastMessageTime: "2 min ago",
        unreadCount: 2,
        isLocked: false,
        messages: [
            { id: "1", senderId: "student", text: "Hi Dr. Mitchell, I'm struggling with my current workload.", timestamp: "10:30 AM", read: true },
            { id: "2", senderId: "advisor", text: "I can see you're taking 24 credits. That's quite heavy. Let's discuss which course you might consider dropping.", timestamp: "10:32 AM", read: true },
            { id: "3", senderId: "student", text: "I was thinking about dropping SEC-401. What do you think?", timestamp: "10:35 AM", read: true },
            { id: "4", senderId: "advisor", text: "That's a good choice. It's one of the harder courses and you can take it next semester when your load is lighter.", timestamp: "10:37 AM", read: true },
            { id: "5", senderId: "student", text: "Thank you for the advice!", timestamp: "10:40 AM", read: false },
        ],
    },
    {
        id: "2",
        studentId: "2",
        studentName: "Lisa Anderson",
        studentAvatar: "https://i.pravatar.cc/150?img=5",
        studentEmail: "lisa.a@university.edu",
        lastMessage: "Can we schedule a meeting?",
        lastMessageTime: "1 hour ago",
        unreadCount: 1,
        messages: [
            { id: "1", senderId: "student", text: "Hi! I need help with my course selection for next semester.", timestamp: "Yesterday", read: true },
            { id: "2", senderId: "advisor", text: "Of course! What are you thinking about taking?", timestamp: "Yesterday", read: true },
            { id: "3", senderId: "student", text: "Can we schedule a meeting?", timestamp: "9:15 AM", read: false },
        ],
    },
    {
        id: "3",
        studentId: "3",
        studentName: "Alex Turner",
        studentAvatar: "https://i.pravatar.cc/150?img=6",
        studentEmail: "alex.t@university.edu",
        lastMessage: "Sounds good, thanks!",
        lastMessageTime: "Yesterday",
        unreadCount: 0,
        messages: [
            { id: "1", senderId: "student", text: "Quick question about graduation requirements", timestamp: "Yesterday", read: true },
            { id: "2", senderId: "advisor", text: "Sure, what would you like to know?", timestamp: "Yesterday", read: true },
            { id: "3", senderId: "student", text: "Sounds good, thanks!", timestamp: "Yesterday", read: true },
        ],
    },
]

export default function MessagesPage() {
    const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS)
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(conversations[0])
    const [message, setMessage] = useState("")
    const [searchQuery, setSearchQuery] = useState("")
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [selectedConversation?.messages])

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault()
        if (!message.trim() || !selectedConversation) return

        const newMessage: Message = {
            id: Date.now().toString(),
            senderId: "advisor",
            text: message,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            read: true,
        }

        setConversations(conversations.map(conv =>
            conv.id === selectedConversation.id
                ? {
                    ...conv,
                    messages: [...conv.messages, newMessage],
                    lastMessage: message,
                    lastMessageTime: "Just now",
                }
                : conv
        ))

        setSelectedConversation({
            ...selectedConversation,
            messages: [...selectedConversation.messages, newMessage],
            lastMessage: message,
            lastMessageTime: "Just now",
        })

        setMessage("")
        toast.success("Message sent!")
    }

    const handleToggleLock = () => {
        if (!selectedConversation) return

        const newStatus = !selectedConversation.isLocked
        setConversations(conversations.map(conv =>
            conv.id === selectedConversation.id
                ? { ...conv, isLocked: newStatus }
                : conv
        ))

        setSelectedConversation({
            ...selectedConversation,
            isLocked: newStatus
        })

        toast.success(newStatus ? "Student locked" : "Student unlocked", {
            description: newStatus ? "Student can no longer send messages." : "Student can now send messages again."
        })
    }

    const filteredConversations = conversations.filter(conv =>
        conv.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.studentEmail.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="p-2 lg:p-4 mx-auto h-[calc(100vh-5rem)]">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full"
            >
                <Card className="border-2 shadow-2xl h-full overflow-hidden">
                    <div className="grid lg:grid-cols-[380px_1fr] h-full">
                        {/* Conversations List */}
                        <div className="border-r border-border/40 flex flex-col h-full">
                            {/* Header */}
                            <div className="p-6 border-b bg-muted/20">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 rounded-xl bg-primary/10">
                                        <MessageSquare className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black">Messages</h2>
                                        <p className="text-xs text-muted-foreground">
                                            {conversations.reduce((sum, conv) => sum + conv.unreadCount, 0)} unread
                                        </p>
                                    </div>
                                </div>

                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search conversations..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 h-10"
                                    />
                                </div>
                            </div>

                            {/* Conversations */}
                            <ScrollArea className="flex-1">
                                <div className="p-2">
                                    {filteredConversations.map((conv) => (
                                        <motion.div
                                            key={conv.id}
                                            whileHover={{ x: 4 }}
                                            onClick={() => setSelectedConversation(conv)}
                                            className={`p-4 rounded-xl cursor-pointer transition-all mb-2 ${selectedConversation?.id === conv.id
                                                ? "bg-primary/10 border-2 border-primary/30"
                                                : "hover:bg-muted/50"
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="relative">
                                                    <Avatar className="h-12 w-12 border-2 border-primary/20">
                                                        <AvatarImage src={conv.studentAvatar} />
                                                        <AvatarFallback>{conv.studentName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                                    </Avatar>
                                                    {conv.unreadCount > 0 && (
                                                        <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs font-black flex items-center justify-center">
                                                            {conv.unreadCount}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <p className="font-bold text-sm truncate">{conv.studentName}</p>
                                                        <p className="text-xs text-muted-foreground">{conv.lastMessageTime}</p>
                                                    </div>
                                                    <p className={`text-sm truncate ${conv.unreadCount > 0 ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                                                        {conv.lastMessage}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>

                        {/* Chat Area */}
                        {selectedConversation ? (
                            <div className="flex flex-col h-full">
                                {/* Chat Header */}
                                <div className="p-6 border-b bg-muted/20 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-12 w-12 border-2 border-primary/20">
                                            <AvatarImage src={selectedConversation.studentAvatar} />
                                            <AvatarFallback>{selectedConversation.studentName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="text-lg font-black">{selectedConversation.studentName}</h3>
                                            <p className="text-xs text-muted-foreground">{selectedConversation.studentEmail}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleToggleLock}
                                            className={`gap-2 rounded-xl h-10 px-4 ${selectedConversation.isLocked ? "text-red-500 hover:text-red-600 hover:bg-red-50" : "text-muted-foreground"}`}
                                        >
                                            {selectedConversation.isLocked ? (
                                                <>
                                                    <Unlock className="h-4 w-4" />
                                                    Unlock Student
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="h-4 w-4" />
                                                    Lock Student
                                                </>
                                            )}
                                        </Button>
                                        <Button variant="ghost" size="icon" className="rounded-xl">
                                            <MoreVertical className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Messages */}
                                <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                                    <div className="space-y-4">
                                        {selectedConversation.messages.map((msg) => (
                                            <motion.div
                                                key={msg.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`flex ${msg.senderId === "advisor" ? "justify-end" : "justify-start"}`}
                                            >
                                                <div className={`max-w-[70%] ${msg.senderId === "advisor" ? "order-2" : "order-1"}`}>
                                                    <div
                                                        className={`p-4 rounded-2xl ${msg.senderId === "advisor"
                                                            ? "bg-primary text-primary-foreground rounded-br-sm"
                                                            : "bg-muted rounded-bl-sm"
                                                            }`}
                                                    >
                                                        <p className="text-sm">{msg.text}</p>
                                                    </div>
                                                    <div className={`flex items-center gap-1 mt-1 px-2 ${msg.senderId === "advisor" ? "justify-end" : "justify-start"}`}>
                                                        <p className="text-xs text-muted-foreground">{msg.timestamp}</p>
                                                        {msg.senderId === "advisor" && (
                                                            msg.read ? (
                                                                <CheckCheck className="h-3 w-3 text-blue-500" />
                                                            ) : (
                                                                <Check className="h-3 w-3 text-muted-foreground" />
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </ScrollArea>

                                {selectedConversation.isLocked ? (
                                    <div className="p-6 border-t bg-red-500/5 backdrop-blur-sm flex items-center justify-center gap-3">
                                        <Lock className="h-5 w-5 text-red-500" />
                                        <p className="text-sm font-bold text-red-600">This student is locked. You must unlock them to send or receive messages.</p>
                                    </div>
                                ) : (
                                    <div className="p-6 border-t bg-background/80 backdrop-blur-sm">
                                        <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-12 w-12 rounded-full bg-muted hover:bg-muted/80 shrink-0"
                                            >
                                                <Paperclip className="h-5 w-5" />
                                            </Button>
                                            <div className="flex-1 relative">
                                                <Input
                                                    placeholder="Type a message..."
                                                    value={message}
                                                    onChange={(e) => setMessage(e.target.value)}
                                                    className="h-12 bg-muted/50 border-2 border-border/40 focus:border-primary rounded-full px-6 text-sm font-medium pr-14"
                                                />
                                                {message.trim() && (
                                                    <Button
                                                        type="submit"
                                                        size="icon"
                                                        className="absolute right-1 top-1 h-10 w-10 rounded-full bg-primary text-white shadow-lg hover:scale-105 transition-all"
                                                    >
                                                        <Send className="h-5 w-5" />
                                                    </Button>
                                                )}
                                            </div>
                                            {!message.trim() && (
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    className="h-12 w-12 rounded-full bg-muted hover:bg-muted/80 shrink-0"
                                                    onClick={() => toast.info("Voice message feature coming soon!")}
                                                >
                                                    <MessageSquare className="h-5 w-5" />
                                                </Button>
                                            )}
                                        </form>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center">
                                    <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                                    <p className="text-lg font-bold text-muted-foreground">Select a conversation</p>
                                    <p className="text-sm text-muted-foreground mt-2">Choose a student to start messaging</p>
                                </div>
                            </div>
                        )}
                    </div>
                </Card>
            </motion.div>
        </div>
    )
}
