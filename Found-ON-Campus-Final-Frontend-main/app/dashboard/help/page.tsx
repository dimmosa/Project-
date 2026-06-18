"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { format } from "date-fns"
import {
  HelpCircle,
  Send,
  ChevronDown,
  Mail,
  LifeBuoy,
  MessageSquare,
  Loader2,
  History,
  Clock,
  AlertCircle,
  LayoutDashboard,
  FileText,
  BookOpen,
  MessageCircle,
  Bot,
  Layers,
  Calendar,
  Bell,
  ArrowRight,
} from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Ticket {
  id: string
  title: string
  priority: string
  description: string
  status: string
  created_at: string
}

const quickLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/assignments", label: "Assignments", icon: FileText },
  { href: "/dashboard/courses", label: "Courses", icon: BookOpen },
  { href: "/dashboard/schedule", label: "Schedule", icon: Calendar },
  { href: "/dashboard/advisor-chat", label: "Advisor chat", icon: MessageCircle },
  { href: "/dashboard/advisor", label: "AI study buddy", icon: Bot },
  { href: "/dashboard/resources", label: "Resource vault", icon: Layers },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
]

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null)
  const [faqFilter, setFaqFilter] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [isLoadingTickets, setIsLoadingTickets] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    priority: "regular",
    description: "",
  })

  const faqs = useMemo(
    () => [
      {
        question: "How do I view or manage my assignments?",
        answer:
          "Open Assignments in the sidebar. You can see active work, deadlines, and upload files where your instructor allows it. The dashboard also highlights upcoming due dates.",
      },
      {
        question: "How do I talk to my academic advisor?",
        answer:
          "Use Advisor Chat in the sidebar once your department has assigned an advisor and your chat request is accepted. You can send messages, voice notes, and meeting requests there.",
      },
      {
        question: "What is the AI study buddy?",
        answer:
          "It is the AI Chatbot page: get explanations, study tips, quizzes, and tools like mind maps. It is separate from your human advisor in Advisor Chat.",
      },
      {
        question: "Where are course materials and files?",
        answer:
          "Try Resource Vault for shared materials. Your enrolled courses and schedule are under Courses and Schedule.",
      },
      {
        question: "How do notifications work?",
        answer:
          "The bell in the top bar shows recent alerts. Open the full Notifications page from the sidebar to see everything and mark items as read.",
      },
      {
        question: "Who do I contact if something is broken?",
        answer:
          "Use Report an issue on this page (title, priority, description). Your submissions appear under My reports. We review tickets through the support queue.",
      },
    ],
    []
  )

  const filteredFaqs = useMemo(() => {
    const q = faqFilter.trim().toLowerCase()
    if (!q) return faqs
    return faqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    )
  }, [faqs, faqFilter])

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/help`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.ok) {
        setTickets(data)
      }
    } catch (err) {
      console.error("Error fetching tickets:", err)
    } finally {
      setIsLoadingTickets(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/help`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newTicket = await response.json()
        setTickets([newTicket, ...tickets])
        setFormData({ title: "", priority: "regular", description: "" })
        toast.success("Request received. We will follow up soon.")
      } else {
        toast.error("Could not submit. Please try again.")
      }
    } catch {
      toast.error("Could not reach the server.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 p-2 lg:p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-8 lg:p-10">
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-background p-3 shadow-md">
                <HelpCircle className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1
                  className="text-2xl font-bold tracking-tight"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Help &amp; support
                </h1>
                <p className="mt-1 max-w-xl text-muted-foreground">
                  Quick links to main areas, answers to common questions, and a form to report problems.
                </p>
              </div>
            </div>
            <Button variant="outline" className="shrink-0 gap-2 rounded-xl" asChild>
              <a href="mailto:support@Found On Campus.edu">
                <Mail className="h-4 w-4" />
                Email support
              </a>
            </Button>
          </div>
        </div>

        <section>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Quick links
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {quickLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <Card className="h-full border transition-colors hover:border-primary/40 hover:bg-muted/30">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-semibold leading-tight">{label}</span>
                    <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground opacity-60" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:items-start">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <h2
                  className="text-lg font-bold"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Common questions
                </h2>
              </div>
              <Input
                placeholder="Filter questions…"
                value={faqFilter}
                onChange={(e) => setFaqFilter(e.target.value)}
                className="max-w-xs rounded-xl"
              />
            </div>

            <Card className="overflow-hidden border-2 shadow-sm">
              <div className="divide-y divide-border/60">
                {filteredFaqs.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted-foreground">
                    No questions match that filter.
                  </p>
                ) : (
                  filteredFaqs.map((faq) => {
                    const key = faq.question
                    const open = openFaq === key
                    return (
                      <Collapsible
                        key={key}
                        open={open}
                        onOpenChange={(isOpen) => setOpenFaq(isOpen ? key : null)}
                      >
                        <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-muted/40">
                          <span className="font-semibold text-sm leading-snug">{faq.question}</span>
                          <div
                            className={`shrink-0 rounded-lg p-1.5 transition-transform ${open ? "rotate-180 bg-primary/15" : "bg-muted"}`}
                          >
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="border-t border-border/40 bg-muted/20 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                            {faq.answer}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    )
                  })
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-secondary/10 p-2">
                <LifeBuoy className="h-5 w-5 text-secondary" />
              </div>
              <h2
                className="text-lg font-bold"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Contact us
              </h2>
            </div>

            <Tabs defaultValue="report" className="w-full">
              <TabsList className="grid h-12 w-full grid-cols-2 rounded-xl bg-muted p-1">
                <TabsTrigger value="report" className="rounded-lg font-semibold">
                  Report issue
                </TabsTrigger>
                <TabsTrigger value="history" className="rounded-lg font-semibold">
                  My reports
                </TabsTrigger>
              </TabsList>

              <TabsContent value="report" className="mt-4">
                <Card className="overflow-hidden border-2">
                  <CardHeader className="border-b bg-muted/30 py-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertCircle className="h-4 w-4 text-primary" />
                      Describe the problem
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5">
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-muted-foreground">
                          Title
                        </Label>
                        <Input
                          placeholder="Short summary"
                          className="h-11"
                          value={formData.title}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-muted-foreground">
                          Priority
                        </Label>
                        <Select
                          value={formData.priority}
                          onValueChange={(v) =>
                            setFormData({ ...formData, priority: v })
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="regular">Regular</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase text-muted-foreground">
                          What happened?
                        </Label>
                        <Textarea
                          placeholder="Steps to reproduce, page name, browser if relevant…"
                          rows={4}
                          className="resize-none"
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                          }
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full font-semibold"
                      >
                        {isSubmitting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="mr-2 h-4 w-4" />
                        )}
                        {isSubmitting ? "Sending…" : "Submit"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="mt-4">
                <Card className="overflow-hidden border-2">
                  <CardHeader className="border-b bg-muted/30 py-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <History className="h-4 w-4 text-primary" />
                      Your tickets
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="max-h-[420px] overflow-y-auto">
                      {isLoadingTickets ? (
                        <div className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                          <p className="text-sm">Loading…</p>
                        </div>
                      ) : tickets.length > 0 ? (
                        <div className="divide-y divide-border/60">
                          {tickets.map((ticket) => (
                            <div key={ticket.id} className="space-y-3 p-4 hover:bg-muted/20">
                              <div className="flex items-start justify-between gap-3">
                                <h4 className="text-sm font-semibold leading-tight">
                                  {ticket.title}
                                </h4>
                                <Badge
                                  className={`shrink-0 text-[10px] uppercase ${
                                    ticket.status === "resolved"
                                      ? "bg-emerald-600"
                                      : ticket.status === "in_progress"
                                        ? "bg-amber-600"
                                        : "bg-blue-600"
                                  }`}
                                >
                                  {ticket.status || "pending"}
                                </Badge>
                              </div>
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {format(
                                  new Date(ticket.created_at),
                                  "MMM d, yyyy · h:mm a"
                                )}
                              </p>
                              <p className="line-clamp-3 text-xs text-muted-foreground">
                                {ticket.description}
                              </p>
                              <Badge variant="outline" className="text-[10px]">
                                {ticket.priority}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                          No reports yet. Submit one from the Report issue tab.
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
