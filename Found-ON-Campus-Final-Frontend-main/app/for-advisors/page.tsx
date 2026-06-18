"use client"

import { motion, useScroll, useTransform, useInView } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  BarChart3,
  CheckSquare,
  MessageSquare,
  Shield,
  Clock,
  FileCheck,
  TrendingUp,
  Bell,
  UserCheck,
  Sparkles,
  ArrowRight,
  Rocket,
  Target,
  Zap,
  CheckCircle2,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useRef, useState, useEffect } from "react"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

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

export default function ForAdvisorsPage() {
  const containerRef = useRef(null)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })

  const heroY = useTransform(scrollYProgress, [0, 1], [0, -50])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const features = [
    {
      icon: Users,
      title: "Student Workload Monitoring",
      description:
        "Track and analyze student course loads with visual dashboards and automated alerts for overload detection.",
      gradient: "from-secondary via-primary to-accent",
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      description:
        "Access comprehensive analytics on student performance, trends, and academic outcomes across your advising group.",
      gradient: "from-primary via-accent to-secondary",
    },
    {
      icon: MessageSquare,
      title: "Student Communication Hub",
      description:
        "Centralized messaging system to communicate with students, share resources, and provide guidance efficiently.",
      gradient: "from-secondary via-accent to-primary",
    },
    {
      icon: Shield,
      title: "Compliance Tracking",
      description:
        "Ensure students meet graduation requirements with automated compliance checks and requirement tracking.",
      gradient: "from-accent via-primary to-secondary",
    },
  ]

  const benefits = [
    { icon: Clock, stat: "60%", label: "Time Saved on Admin Tasks" },
    { icon: UserCheck, stat: "10,000+", label: "Advisors Using Platform" },
    { icon: TrendingUp, stat: "45%", label: "Improved Student Outcomes" },
    { icon: Bell, stat: "Real-time", label: "Instant Notifications" },
  ]

  const workflow = [
    { step: "1", title: "Monitor", description: "Track student progress in real-time" },
    { step: "2", title: "Review", description: "Approve course selections efficiently" },
    { step: "3", title: "Advise", description: "Provide personalized guidance" },
    { step: "4", title: "Analyze", description: "Generate insights and reports" },
  ]

  return (
    <div ref={containerRef} className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 via-primary/10 to-accent/10 gradient-animate" />
        <motion.div
          className="absolute top-20 right-10 w-[500px] h-[500px] bg-gradient-to-br from-secondary/20 via-primary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 15, repeat: Number.POSITIVE_INFINITY }}
        />
        <motion.div
          className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-accent/20 via-secondary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 15, repeat: Number.POSITIVE_INFINITY, delay: 2 }}
        />

        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary/10 rounded-full mb-8 border border-secondary/20"
              >
                <Shield className="h-4 w-4 text-secondary animate-pulse" />
                <span className="text-sm font-medium text-secondary">For Advisors</span>
              </motion.div>

              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance mb-6 leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Empower Your Advising with{" "}
                <span className="bg-gradient-to-r from-secondary via-primary to-accent bg-clip-text text-transparent gradient-animate">
                  Smart Tools
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground text-pretty mb-10">
                Streamline your advising workflow with powerful analytics, automated approvals, and real-time student
                monitoring. Transform how you support student success.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    asChild
                    className="w-full sm:w-auto bg-gradient-to-r from-secondary via-primary to-secondary gradient-animate"
                  >
                    <Link href="/signup">
                      Sign In
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" variant="outline" asChild className="w-full sm:w-auto bg-transparent">
                    <Link href="/contact">Contact</Link>
                  </Button>
                </motion.div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border/50">
                <div>
                  <div className="text-2xl font-bold text-foreground">10K+</div>
                  <div className="text-xs text-muted-foreground">Advisors</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">60%</div>
                  <div className="text-xs text-muted-foreground">Time Saved</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">98%</div>
                  <div className="text-xs text-muted-foreground">Satisfaction</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="relative aspect-square lg:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
              >
                <Image
                  src="/university-students-collaboration.jpg"
                  alt="Academic advisor working"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </motion.div>

              {/* Floating Cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-xl border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">60%</p>
                    <p className="text-sm text-muted-foreground">Time Saved</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="absolute -top-6 -right-6 bg-card p-4 rounded-xl shadow-xl border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">45%</p>
                    <p className="text-sm text-muted-foreground">Better Outcomes</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <section className="py-20 bg-muted/30 relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20">
              <BarChart3 className="h-4 w-4 mr-2" />
              Proven Results
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Why Advisors Choose Us
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Real metrics from advisors who have transformed their workflow
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                whileHover={{ y: -8, scale: 1.05 }}
                className="h-full"
              >
                <Card className="h-full border-2 hover:border-secondary/50 transition-all duration-300 hover:shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 via-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <CardContent className="p-8 text-center relative z-10">
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                      className="h-14 w-14 rounded-2xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center mx-auto mb-6 shadow-lg"
                    >
                      <benefit.icon className="h-7 w-7 text-white" />
                    </motion.div>
                    <p className="text-4xl lg:text-5xl font-bold text-foreground mb-2 bg-clip-text bg-gradient-to-r from-secondary to-primary">
                      {benefit.stat.includes("+") || benefit.stat.includes("%") ? (
                        <>
                          {benefit.stat.includes("Real-time") ? (
                            benefit.stat
                          ) : (
                            <>
                              <AnimatedCounter value={benefit.stat.replace(/[^0-9]/g, "")} />
                              {benefit.stat.includes("%") ? "%" : benefit.stat.includes("+") ? "+" : ""}
                            </>
                          )}
                        </>
                      ) : (
                        benefit.stat
                      )}
                    </p>
                    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{benefit.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
              <Sparkles className="h-4 w-4 mr-2" />
              Powerful Features
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Comprehensive Advising Tools
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
              Everything you need to support student success and streamline your workflow
            </p>
          </motion.div>

          <div className="max-w-7xl mx-auto">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full relative px-4 md:px-12"
            >
              <CarouselContent className="-ml-4 md:-ml-6">
                {features.map((feature, index) => (
                  <CarouselItem key={index} className="pl-4 md:pl-6 md:basis-1/2 lg:basis-1/3">
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                      whileHover={{ y: -12, scale: 1.03 }}
                      className="h-full py-4"
                    >
                      <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl relative overflow-hidden group rounded-3xl">
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                        />
                        <CardContent className="p-8 relative z-10 h-full flex flex-col">
                          <motion.div
                            whileHover={{ rotate: 360, scale: 1.2 }}
                            transition={{ duration: 0.6 }}
                            className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-8 shadow-2xl shadow-primary/20`}
                          >
                            <feature.icon className="h-8 w-8 text-white" />
                          </motion.div>
                          <h3 className="text-2xl font-bold mb-4 text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                            {feature.title}
                          </h3>
                          <p className="text-muted-foreground text-lg leading-relaxed">{feature.description}</p>
                        </CardContent>
                      </Card>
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
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-20 lg:py-32 bg-muted/30 relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-accent/10 text-accent border-accent/20">
              <Target className="h-4 w-4 mr-2" />
              Simple Process
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Streamlined Advising Workflow
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
              Four simple steps to effective student advising
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {workflow.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                whileHover={{ y: -8, scale: 1.05 }}
                className="h-full"
              >
                <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <CardContent className="p-8 relative z-10">
                    <div className="flex justify-center mb-6">
                      <motion.div
                        whileHover={{ rotate: 360, scale: 1.2 }}
                        transition={{ duration: 0.6 }}
                        className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-white font-bold text-xl shadow-xl"
                      >
                        {item.step}
                      </motion.div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-3 text-foreground text-center" style={{ fontFamily: "var(--font-heading)" }}>
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-center">{item.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-primary to-accent gradient-animate opacity-95" />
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
              <Rocket className="h-20 w-20 text-white mx-auto mb-8" />
            </motion.div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white text-balance mb-6 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Ready to Transform Your Advising Practice?
            </h2>
            <p className="text-lg lg:text-xl text-white/95 text-pretty max-w-2xl mx-auto mb-10">
              Join thousands of advisors using our platform to provide better support and achieve better outcomes. Start your journey today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  variant="secondary"
                  asChild
                  className="shadow-2xl bg-white text-primary hover:bg-white/90"
                >
                  <Link href="/signup">
                    Schedule a Demo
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
                  <Link href="/contact">Talk to Sales</Link>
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
