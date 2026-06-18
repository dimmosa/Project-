"use client"

import type React from "react"

import { motion, useScroll, useTransform, useInView } from "framer-motion"
import { useRef, useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import {
  GraduationCap,
  Calendar,
  Brain,
  BarChart3,
  Shield,
  Sparkles,
  ArrowRight,
  Users,
  Clock,
  Award,
  Target,
  Zap,
  Star,
  Quote,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  Lightbulb,
  Rocket,
} from "lucide-react"

function AnimatedCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const numericValue = Number.parseInt(value.replace(/[^0-9]/g, ""))

  useEffect(() => {
    if (isInView && !isNaN(numericValue)) {
      let start = 0
      const duration = 2000
      const increment = numericValue / (duration / 16)

      const timer = setInterval(() => {
        start += increment
        if (start >= numericValue) {
          setCount(numericValue)
          clearInterval(timer)
        } else {
          setCount(Math.floor(start))
        }
      }, 16)

      return () => clearInterval(timer)
    }
  }, [isInView, numericValue])

  return (
    <span ref={ref}>
      {isNaN(numericValue) ? value : count.toLocaleString()}
      {suffix}
    </span>
  )
}

function FloatingParticles() {
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 })
  const [particles, setParticles] = useState<Array<{ x: number; y: number; targetX: number; targetY: number; duration: number }>>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Set mounted flag and generate particle positions client-side only
    setMounted(true)

    if (typeof window !== "undefined") {
      const width = window.innerWidth
      const height = window.innerHeight

      setDimensions({ width, height })

      // Generate random positions for particles
      setParticles(
        Array.from({ length: 15 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          targetX: Math.random() * width,
          targetY: Math.random() * height,
          duration: Math.random() * 10 + 10,
        }))
      )

      const handleResize = () => {
        const newWidth = window.innerWidth
        const newHeight = window.innerHeight
        setDimensions({ width: newWidth, height: newHeight })
      }

      window.addEventListener("resize", handleResize)
      return () => window.removeEventListener("resize", handleResize)
    }
  }, [])

  // Don't render particles until mounted to avoid hydration mismatch
  if (!mounted) {
    return <div className="absolute inset-0 overflow-hidden pointer-events-none" />
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-full"
          initial={{
            x: particle.x,
            y: particle.y,
          }}
          animate={{
            x: particle.targetX,
            y: particle.targetY,
          }}
          transition={{
            duration: particle.duration,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "reverse",
          }}
        />
      ))}
    </div>
  )
}

function FadeInSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function LandingPage() {
  const statsRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: statsRef,
    offset: ["start start", "end start"],
  })

  const statsY = useTransform(scrollYProgress, [0, 1], [0, -50])
  const statsOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const stats = [
    { value: "15000", suffix: "+", label: "Active Students", icon: Users, color: "from-primary to-accent" },
    { value: "2", suffix: "", label: "Expert Advisors", icon: GraduationCap, color: "from-secondary to-primary" },
    { value: "2", suffix: "", label: "Departments", icon: Target, color: "from-accent to-secondary" },
    { value: "24/7", suffix: "", label: "Smart Support", icon: Zap, color: "from-primary to-secondary" },
  ]

  const coreFeatures = [
    {
      icon: Brain,
      title: "AI Course Recommendations",
      description:
        "Get personalized course suggestions powered by machine learning, analyzing your major, career goals, GPA, and optimal workload capacity.",
      gradient: "from-primary to-accent",
    },
    {
      icon: Calendar,
      title: "Smart Study Scheduling",
      description:
        "AI automatically generates weekly study plans with time-blocked sessions for each course, assignments, and exam preparation.",
      gradient: "from-secondary to-primary",
    },
    {
      icon: BarChart3,
      title: "Real-Time Workload Analytics",
      description:
        "Track credit hours, study commitments, and assignment load with live dashboards that prevent academic burnout.",
      gradient: "from-accent to-secondary",
    },
    {
      icon: Target,
      title: "Progress & Performance Tracking",
      description:
        "Monitor assignment completion, study hours, GPA trends, and academic milestones with detailed visual analytics.",
      gradient: "from-primary to-secondary",
    },
  ]

  const testimonials = [
    {
      name: "Emma Rodriguez",
      role: "Computer Science, Junior",
      content:
        "Found On Campus completely transformed how I manage my courses. The AI recommendations helped me balance my workload perfectly!",
      rating: 5,
      avatar: "/diverse-female-student.png",
    },
    {
      name: "Dr. James Chen",
      role: "Academic Advisor, Engineering",
      content:
        "This platform revolutionized my advising workflow. I can now proactively identify at-risk students and provide timely support.",
      rating: 5,
      avatar: "/male-professor.png",
    },
    {
      name: "Sarah Mitchell",
      role: "Business Admin, Sophomore",
      content:
        "The automatic scheduling feature is incredible! I've saved at least 10 hours per week on planning. Absolutely game-changing!",
      rating: 5,
      avatar: "/smiling-female-student.png",
    },
  ]

  const benefits = [
    { label: "Faster Planning", value: "10", suffix: "x", icon: Zap, color: "from-primary to-accent" },
    { label: "Completion Rate", value: "98", suffix: "%", icon: CheckCircle2, color: "from-secondary to-primary" },
  ]

  const howItWorks = [
    {
      step: "01",
      title: "Sign Up & Setup Profile",
      description: "Create your account and complete your academic profile with major, courses, and goals.",
      icon: Users,
    },
    {
      step: "02",
      title: "Get AI Recommendations",
      description: "Receive personalized course suggestions based on your profile and workload capacity.",
      icon: Brain,
    },
    {
      step: "03",
      title: "Build Your Schedule",
      description: "Auto-generate optimized study schedules with AI-powered time blocking for each course.",
      icon: Calendar,
    },
    {
      step: "04",
      title: "Track & Optimize",
      description: "Monitor progress in real-time and get intelligent alerts to stay on track for success.",
      icon: TrendingUp,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section - Top Part (Main Content) */}
      <section className="relative pt-32 pb-12 lg:pt-40 lg:pb-16 overflow-hidden">
        <FloatingParticles />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5" />
        <motion.div
          className="absolute top-20 right-10 w-[600px] h-[600px] bg-gradient-to-br from-primary/20 via-secondary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 90, 0],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 12, repeat: Number.POSITIVE_INFINITY }}
        />
        <motion.div
          className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-gradient-to-tr from-accent/20 via-secondary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1.3, 1, 1.3],
            rotate: [90, 0, 90],
            opacity: [0.6, 0.3, 0.6],
          }}
          transition={{ duration: 12, repeat: Number.POSITIVE_INFINITY, delay: 2 }}
        />

        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-6xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <Badge className="mb-8 px-3 py-2 md:px-6 md:py-3 text-sm md:text-lg bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 text-foreground border-primary/40 shadow-lg inline-flex items-center flex-wrap justify-center gap-2 max-w-full">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 animate-pulse shrink-0" />
                <span className="text-center break-words">AI-Powered Academic Excellence Platform</span>
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              <span className="text-balance block">Transform Your</span>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent gradient-animate text-balance block mt-2">
                Academic Journey
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="text-lg md:text-xl lg:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed text-pretty font-medium"
            >
              The intelligent platform where students plan courses with AI recommendations and advisors monitor workload
              to ensure academic success.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <motion.div whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  className="text-lg px-10 h-14 shadow-2xl shadow-primary/40 bg-gradient-to-r from-primary via-secondary to-primary hover:shadow-primary/60 transition-all duration-300 gradient-animate"
                  asChild
                >
                  <Link href="/signup">
                    Get Started
                    <ArrowRight className="ml-3 h-5 w-5" />
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-10 h-14 bg-background/90 backdrop-blur-lg border-2 hover:bg-background/80 hover:border-primary/50 transition-all duration-300"
                  asChild
                >
                  <Link href="/features">
                    <Rocket className="mr-3 h-5 w-5" />
                    Explore Features
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hero Section - Bottom Part (Stats) */}
      <section ref={statsRef} className="relative pt-8 pb-20 lg:pt-12 lg:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5" />
        <motion.div
          style={{ y: statsY, opacity: statsOpacity }}
          className="container mx-auto px-4 lg:px-8 relative z-10"
        >
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.7 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pt-8 border-t-2 border-border/50"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.8 + index * 0.15, type: "spring" }}
                  whileHover={{ scale: 1.08, y: -8 }}
                  className="group text-center p-8 rounded-3xl bg-gradient-to-br from-card via-background to-muted/40 backdrop-blur-sm border-2 border-border/50 shadow-xl hover:shadow-2xl hover:border-primary/30 transition-all duration-300 relative overflow-hidden"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                  />
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.2 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10"
                  >
                    <stat.icon className="h-12 w-12 text-primary mx-auto mb-5" />
                  </motion.div>
                  <div
                    className={`text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${stat.color} mb-3 relative z-10`}
                  >
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-sm lg:text-base text-muted-foreground font-semibold relative z-10">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-32 lg:py-40 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-background to-muted/30" />
        <motion.div
          className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-gradient-to-r from-primary/10 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
          }}
          transition={{ duration: 20, repeat: Number.POSITIVE_INFINITY }}
        />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <FadeInSection>
            <div className="text-center max-w-4xl mx-auto mb-20">
              <Badge className="mb-6 px-5 py-2.5 text-lg bg-gradient-to-r from-secondary/20 to-accent/20 text-foreground border-secondary/40">
                <Zap className="h-5 w-5 mr-2" />
                Powerful Features
              </Badge>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Everything You Need for
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent gradient-animate mt-2">
                  Academic Excellence
                </span>
              </h2>
              <p className="text-base lg:text-lg text-muted-foreground leading-relaxed text-pretty">
                Comprehensive AI-powered tools designed to optimize your educational journey from course selection to
                graduation.
              </p>
            </div>
          </FadeInSection>

          <FadeInSection delay={0.2}>
            <div className="max-w-7xl mx-auto">
              <Carousel
                opts={{
                  align: "start",
                  loop: true,
                }}
                className="w-full relative px-4 md:px-12"
              >
                <CarouselContent className="-ml-4 md:-ml-6">
                  {coreFeatures.map((feature, index) => (
                    <CarouselItem key={feature.title} className="pl-4 md:pl-6 md:basis-1/2 lg:basis-1/3">
                      <motion.div
                        whileHover={{ y: -12, scale: 1.02 }}
                        transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
                        className="h-full group py-4"
                      >
                        <div className="h-full p-8 rounded-3xl bg-gradient-to-br from-background via-muted/30 to-background border-2 border-border/50 hover:border-primary/50 transition-all duration-300 relative overflow-hidden shadow-xl hover:shadow-2xl">
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                          />
                          <div className="relative z-10">
                            <motion.div
                              whileHover={{ rotate: 360, scale: 1.15 }}
                              transition={{ duration: 0.6 }}
                              className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-8 shadow-2xl shadow-primary/20`}
                            >
                              <feature.icon className="h-8 w-8 text-white" />
                            </motion.div>
                            <h3
                              className="text-2xl font-bold mb-4 text-balance leading-tight group-hover:text-primary transition-colors"
                              style={{ fontFamily: "var(--font-heading)" }}
                            >
                              {feature.title}
                            </h3>
                            <p className="text-muted-foreground leading-relaxed text-lg">{feature.description}</p>
                          </div>
                        </div>
                      </motion.div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <div className="flex justify-center gap-6 mt-16">
                  <CarouselPrevious className="static translate-x-0 translate-y-0 h-14 w-14 border-2 border-primary/20 hover:border-primary hover:bg-primary/5 transition-all text-primary" />
                  <CarouselNext className="static translate-x-0 translate-y-0 h-14 w-14 border-2 border-primary/20 hover:border-primary hover:bg-primary/5 transition-all text-primary" />
                </div>
              </Carousel>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 lg:py-40 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 relative overflow-hidden">
        <motion.div
          className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-accent/10 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
          }}
          transition={{ duration: 20, repeat: Number.POSITIVE_INFINITY }}
        />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <FadeInSection>
            <div className="text-center max-w-4xl mx-auto mb-20">
              <Badge className="mb-6 px-5 py-2.5 text-lg bg-gradient-to-r from-primary/20 to-secondary/20 text-foreground border-primary/40">
                <Lightbulb className="h-5 w-5 mr-2" />
                How It Works
              </Badge>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Get Started in{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent gradient-animate">
                  4 Simple Steps
                </span>
              </h2>
              <p className="text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
                Start your journey to academic success in just four easy steps
              </p>
            </div>
          </FadeInSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {howItWorks.map((item, index) => (
              <FadeInSection key={item.step} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -12, scale: 1.05 }}
                  transition={{ duration: 0.3, type: "spring" }}
                  className="relative h-full flex"
                >
                  <div className="relative p-8 rounded-2xl bg-gradient-to-br from-background via-muted/30 to-background border-2 border-border/50 hover:border-primary/50 hover:shadow-2xl transition-all duration-300 text-center group w-full flex flex-col">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
                    <div className="relative z-10 flex flex-col h-full">
                      <div className="flex justify-center mb-6">
                        <motion.div
                          whileHover={{ scale: 1.2, rotate: 360 }}
                          transition={{ duration: 0.6 }}
                          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-2xl font-bold text-white shadow-xl"
                        >
                          {item.step}
                        </motion.div>
                      </div>
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ duration: 0.3 }}
                        className="mb-6"
                      >
                        <item.icon className="h-12 w-12 text-primary mx-auto" />
                      </motion.div>
                      <h3 className="text-xl font-bold mb-3 text-balance group-hover:text-primary transition-colors" style={{ fontFamily: "var(--font-heading)" }}>
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-sm flex-1">{item.description}</p>
                    </div>
                  </div>
                </motion.div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 lg:py-40 bg-gradient-to-b from-background via-muted/20 to-background relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/3 via-secondary/3 to-accent/3" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <FadeInSection>
            <div className="text-center max-w-4xl mx-auto mb-20">
              <Badge className="mb-6 px-5 py-2.5 text-lg bg-gradient-to-r from-accent/20 to-primary/20 text-foreground border-accent/40">
                <Star className="h-5 w-5 mr-2" />
                Success Stories
              </Badge>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Loved by Students & Advisors
              </h2>
              <p className="text-base lg:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                Join thousands who have transformed their academic journey with our platform
              </p>
            </div>
          </FadeInSection>

          <FadeInSection delay={0.2}>
            <div className="max-w-7xl mx-auto">
              <Carousel opts={{ align: "start", loop: true }} className="w-full">
                <CarouselContent className="-ml-2 md:-ml-4">
                  {testimonials.map((testimonial, index) => (
                    <CarouselItem key={index} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1, duration: 0.3 }}
                        whileHover={{ y: -12, scale: 1.02 }}
                        className="p-2 h-full"
                      >
                        <div className="h-full p-8 rounded-2xl bg-gradient-to-br from-background via-muted/30 to-background border-2 border-border/50 hover:border-primary/50 transition-all duration-300 shadow-lg hover:shadow-2xl relative overflow-hidden group">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
                          <div className="relative z-10">
                            <Quote className="h-10 w-10 text-primary/40 mb-6" />
                            <div className="flex gap-1.5 mb-6">
                              {[...Array(testimonial.rating)].map((_, i) => (
                                <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                              ))}
                            </div>
                            <p className="text-foreground text-base mb-8 leading-relaxed italic">
                              "{testimonial.content}"
                            </p>
                            <div className="flex items-center gap-4 pt-6 border-t border-border/50">
                              <motion.img
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.3 }}
                                src={testimonial.avatar || "/placeholder.svg"}
                                alt={testimonial.name}
                                className="h-14 w-14 rounded-full border-2 border-primary/30 shadow-lg object-cover"
                              />
                              <div>
                                <p className="font-bold text-base">{testimonial.name}</p>
                                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="hidden md:flex -left-12" />
                <CarouselNext className="hidden md:flex -right-12" />
              </Carousel>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* Proven Results Section */}
      {/* <section className="py-32 lg:py-40 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5" />
        <motion.div
          className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.4, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 25, repeat: Number.POSITIVE_INFINITY }}
        />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <FadeInSection>
            <div className="text-center max-w-4xl mx-auto mb-20">
              <Badge className="mb-6 px-5 py-2.5 text-lg bg-gradient-to-r from-primary/20 to-accent/20 text-foreground border-primary/40">
                <TrendingUp className="h-5 w-5 mr-2" />
                Real Results
              </Badge>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent gradient-animate">
                  Proven Results
                </span>{" "}
                That Matter
              </h2>
              <p className="text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
                Real metrics from thousands of students and advisors who trust our platform
              </p>
            </div>
          </FadeInSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => (
              <FadeInSection key={benefit.label} delay={index * 0.1}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -8 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="text-center p-8 rounded-2xl bg-gradient-to-br from-background via-muted/30 to-background border-2 border-border/50 hover:border-primary/50 transition-all duration-300 shadow-lg hover:shadow-2xl relative overflow-hidden group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`} />
                  <div className="relative z-10">
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.2 }}
                      transition={{ duration: 0.6 }}
                      className="mb-6"
                    >
                      <benefit.icon className="h-14 w-14 text-primary mx-auto" />
                    </motion.div>
                    <div
                      className={`text-4xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${benefit.color} mb-4`}
                    >
                      <AnimatedCounter value={benefit.value} suffix={benefit.suffix} />
                    </div>
                    <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                      {benefit.label}
                    </div>
                  </div>
                </motion.div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section> */}

      <section className="py-32 lg:py-40 relative overflow-hidden">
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
          <FadeInSection>
            <div className="max-w-5xl mx-auto text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Rocket className="h-24 w-24 text-white mx-auto mb-10" />
              </motion.div>
              <h2
                className="text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-white text-balance leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Ready to Transform Your Academic Success?
              </h2>
              <p className="text-lg lg:text-xl text-white/95 mb-12 text-pretty leading-relaxed max-w-3xl mx-auto">
                Join thousands of students and advisors already planning smarter with our AI-powered platform. Start
                your journey today.
              </p>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
                className="flex flex-col sm:flex-row items-center justify-center gap-6"
              >
                <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    className="text-lg px-12 h-14 bg-white text-primary hover:bg-white/90 shadow-2xl"
                    asChild
                  >
                    <Link href="/signup">
                      Join Found On Campus
                      <ArrowRight className="ml-3 h-5 w-5" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-12 h-14 bg-white/10 backdrop-blur-lg border-2 border-white/30 text-white hover:bg-white/20"
                    asChild
                  >
                    <Link href="/contact">
                      <BookOpen className="mr-3 h-5 w-5" />
                      Schedule Demo
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </FadeInSection>
        </div>
      </section>

      <Footer />
    </div>
  )
}
