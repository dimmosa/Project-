"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import Link from "next/link"
import { useState, useRef } from "react"
import {
  Brain,
  Calendar,
  FileText,
  Search,
  BarChart3,
  MessageSquare,
  Bell,
  Award,
  RefreshCw,
  CheckCircle2,
  ThumbsUp,
  Lightbulb,
  Users,
  ClipboardCheck,
  LineChart,
  UserCheck,
  Upload,
  Target,
  Clock,
  BookOpen,
  Zap,
  TrendingUp,
  ChevronDown,
  ArrowRight,
} from "lucide-react"

export default function FeaturesPage() {
  const [openCategory, setOpenCategory] = useState<string | null>("Course Management")

  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })

  const heroY = useTransform(scrollYProgress, [0, 1], [0, -50])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const featureCategories = [
    {
      category: "Course Management",
      icon: BookOpen,
      color: "primary",
      features: [
        {
          icon: Search,
          title: "Add Course by Name",
          description:
            "Simply type the course name and our system automatically fetches all details including lecture times, tutorials, and weekly topics.",
        },
        {
          icon: Brain,
          title: "AI Syllabus Reconstruction",
          description:
            "When official syllabi aren't available, AI generates comprehensive course outlines based on historical data.",
        },
        {
          icon: BookOpen,
          title: "View Course Details",
          description:
            "Access complete course information including prerequisites, credits, instructor info, and enrollment capacity.",
        },
        {
          icon: Calendar,
          title: "Course Schedule View",
          description:
            "See all your lectures, tutorials, and labs in an intuitive calendar format with conflict detection.",
        },
      ],
    },
    {
      category: "Assignment Intelligence",
      icon: FileText,
      color: "secondary",
      features: [
        {
          icon: Upload,
          title: "Upload Any File Format",
          description: "Drop PDFs, images, Word docs, or any assignment file and let AI do the heavy lifting.",
        },
        {
          icon: Brain,
          title: "Auto Extract Requirements",
          description:
            "AI automatically pulls out deadlines, requirements, topics, and estimates effort needed for completion.",
        },
        {
          icon: Target,
          title: "Assignment Tracker",
          description: "Monitor all upcoming deadlines with status tracking—not started, in progress, or completed.",
        },
        {
          icon: CheckCircle2,
          title: "Assignment History",
          description: "View all past assignments with completion rates and time spent for better future planning.",
        },
      ],
    },
    {
      category: "AI Study Planning",
      icon: Lightbulb,
      color: "accent",
      features: [
        {
          icon: Calendar,
          title: "Auto Weekly Study Plans",
          description:
            "AI generates complete weekly schedules with allocated study blocks for each course and assignment.",
        },
        {
          icon: Lightbulb,
          title: "Daily Study Suggestions",
          description: "Get AI recommendations on what to focus on today with prioritized tasks and time estimates.",
        },
        {
          icon: Clock,
          title: "Smart Break Management",
          description: "AI includes optimal break periods to prevent burnout and maintain peak productivity.",
        },
        {
          icon: RefreshCw,
          title: "Auto Task Rescheduling",
          description: "Incomplete tasks automatically move to available time slots without manual intervention.",
        },
      ],
    },
    {
      category: "AI Recommendations",
      icon: Brain,
      color: "primary",
      features: [
        {
          icon: Target,
          title: "Course Fit Analysis",
          description:
            "Ask if you should take a specific elective and get detailed analysis based on workload and goals.",
        },
        {
          icon: BarChart3,
          title: "Workload Impact Assessment",
          description: "See exactly how adding a course affects your total weekly study hours and difficulty balance.",
        },
        {
          icon: Award,
          title: "Multi-Course Optimizer",
          description:
            "Input 5+ courses, specify how many to take, and get the optimal combination for your situation.",
        },
        {
          icon: TrendingUp,
          title: "Drop Course Suggestions",
          description: "AI recommends which course to drop with detailed reasoning when you're overcommitted.",
        },
      ],
    },
    {
      category: "Progress & Analytics",
      icon: BarChart3,
      color: "secondary",
      features: [
        {
          icon: LineChart,
          title: "Personal Analytics Dashboard",
          description: "View comprehensive statistics on study patterns, completion rates, and time spent per course.",
        },
        {
          icon: TrendingUp,
          title: "Productivity Trends",
          description: "Visualize your productivity patterns over time to identify when you're most effective.",
        },
        {
          icon: CheckCircle2,
          title: "Completion Rate Tracking",
          description: "See percentage of tasks completed vs. planned with weekly and monthly breakdowns.",
        },
        {
          icon: Target,
          title: "Goal Achievement Tracking",
          description: "Monitor progress toward your academic goals with milestone tracking and celebrations.",
        },
      ],
    },
    {
      category: "Advisor Collaboration",
      icon: Users,
      color: "primary",
      features: [
        {
          icon: MessageSquare,
          title: "Direct Chat",
          description: "Send messages to your advisor with file attachments and maintain complete chat history.",
        },

        {
          icon: Calendar,
          title: "Meeting Scheduler",
          description: "Request and schedule advising appointments directly through the platform.",
        },
      ],
    },

    {
      category: "Notifications & Alerts",
      icon: Bell,
      color: "secondary",
      features: [
        {
          icon: Bell,
          title: "Smart Reminders",
          description: "Get timely notifications for assignments, exams, and scheduled study sessions.",
        },
        {
          icon: Calendar,
          title: "Deadline Alerts",
          description: "Receive reminders before homework is due with customizable notification timing.",
        },
        {
          icon: RefreshCw,
          title: "Schedule Change Notifications",
          description: "Be informed when AI reschedules your tasks or detects schedule conflicts.",
        },
        {
          icon: MessageSquare,
          title: "Advisor Message Alerts",
          description: "Get instant notifications when your advisor sends messages or responds to requests.",
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-32 pb-16 lg:pt-40 lg:pb-20 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-secondary/8 to-accent/8 gradient-animate" />
        <motion.div
          className="absolute top-20 right-10 w-[500px] h-[500px] bg-gradient-to-br from-primary/20 via-secondary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 15, repeat: Number.POSITIVE_INFINITY }}
        />
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="container mx-auto px-4 lg:px-8 relative z-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl mx-auto text-center"
          >
            <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20">
              <Zap className="h-4 w-4 mr-2" />
              Complete Feature Set
            </Badge>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-balance leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Every Tool You Need for{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent gradient-animate">
                Academic Excellence
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 text-pretty">
              Discover all the powerful features that make Found On Campus the ultimate platform for students and advisors.
              From AI-powered planning to real-time analytics—we've got you covered.
            </p>
            {/* <Button size="lg" asChild className="bg-gradient-to-r from-primary via-secondary to-primary gradient-animate">
              <Link href="/signup">Start Free Trial</Link>
            </Button> */}
          </motion.div>
        </motion.div>
      </section>

      {/* Feature Categories - Accordion Style */}
      <section className="py-20 lg:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
              <Lightbulb className="h-4 w-4 mr-2" />
              All Features
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Explore Our Features
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
              Click on any category to discover all the powerful features within
            </p>
          </motion.div>

          <div className="space-y-4">
            {featureCategories.map((category, catIndex) => {
              const isOpen = openCategory === category.category
              const gradientMap: Record<string, string> = {
                primary: "from-primary via-secondary to-accent",
                secondary: "from-secondary via-primary to-accent",
                accent: "from-accent via-primary to-secondary",
              }
              const gradient = gradientMap[category.color] || gradientMap.primary

              return (
                <motion.div
                  key={category.category}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: catIndex * 0.1 }}
                  className="relative"
                >
                  <Collapsible
                    open={isOpen}
                    onOpenChange={(open) => setOpenCategory(open ? category.category : null)}
                  >
                    <CollapsibleTrigger className="w-full">
                      <motion.div
                        whileHover={{ scale: 1.01 }}
                        className={`w-full p-6 lg:p-8 rounded-2xl border-2 transition-all duration-300 ${isOpen
                          ? "bg-gradient-to-br from-background via-primary/5 to-background border-primary/50 shadow-xl"
                          : "bg-background border-border hover:border-primary/30 hover:shadow-lg"
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <motion.div
                              animate={{ rotate: isOpen ? 360 : 0 }}
                              transition={{ duration: 0.6 }}
                              className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}
                            >
                              <category.icon className="h-7 w-7 text-white" />
                            </motion.div>
                            <div className="text-left">
                              <h3
                                className={`text-2xl lg:text-3xl font-bold mb-1 transition-colors ${isOpen ? "text-primary" : "text-foreground"
                                  }`}
                                style={{ fontFamily: "var(--font-heading)" }}
                              >
                                {category.category}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {category.features.length} features available
                              </p>
                            </div>
                          </div>
                          <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                            className="h-8 w-8 rounded-full bg-muted flex items-center justify-center"
                          >
                            <ChevronDown className="h-5 w-5 text-foreground" />
                          </motion.div>
                        </div>
                      </motion.div>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mt-4"
                      >
                        <div className="grid md:grid-cols-2 gap-4 p-6 rounded-xl bg-muted/30 border border-border/50">
                          {category.features.map((feature, index) => (
                            <motion.div
                              key={feature.title}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ x: 4 }}
                              className="group"
                            >
                              <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-background/50 transition-all duration-300">
                                <div
                                  className={`h-10 w-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-110 transition-transform`}
                                >
                                  <feature.icon className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-bold text-foreground mb-1.5 group-hover:text-primary transition-colors">
                                    {feature.title}
                                  </h4>
                                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </CollapsibleContent>
                  </Collapsible>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent gradient-animate opacity-95" />
        <motion.div
          className="absolute top-0 right-0 w-[800px] h-[800px] bg-white/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 100, 0],
            y: [0, -100, 0],
          }}
          transition={{ duration: 15, repeat: Number.POSITIVE_INFINITY }}
        />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Zap className="h-20 w-20 text-white mx-auto mb-8" />
            </motion.div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white text-balance mb-6 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Ready to Experience All These Features?
            </h2>
            <p className="text-lg lg:text-xl text-white/95 text-pretty max-w-2xl mx-auto mb-10">
              Discover how Found On Campus can transform your academic journey.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  variant="secondary"
                  asChild
                  className="shadow-2xl bg-white text-primary hover:bg-white/90"
                >
                  <Link href="/signup">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="bg-white/10 backdrop-blur-lg border-2 border-white/30 text-white hover:bg-white/20"
                >
                  <Link href="/contact">Contact Sales</Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
