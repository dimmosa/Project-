"use client"

import { motion, useScroll, useTransform, useInView } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Target,
  Heart,
  Lightbulb,
  Users,
  Award,
  TrendingUp,
  Globe,
  Sparkles,
  Rocket,
  Zap,
  Shield,
  CheckCircle2,
  ArrowRight,
  Calendar,
  BookOpen,
  GraduationCap,
} from "lucide-react"
import Link from "next/link"
import { useRef, useState, useEffect } from "react"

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

export default function AboutPage() {
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })

  const heroY = useTransform(scrollYProgress, [0, 1], [0, -50])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const values = [
    {
      icon: Target,
      title: "Student-Centric",
      description: "Every decision we make is guided by what's best for student success and academic excellence.",
      gradient: "from-primary to-secondary",
    },
    {
      icon: Lightbulb,
      title: "Innovation First",
      description: "We leverage cutting-edge AI and technology to solve real academic challenges.",
      gradient: "from-secondary to-accent",
    },
    {
      icon: Heart,
      title: "Empathy & Support",
      description: "We understand the challenges of academic life and build solutions with care.",
      gradient: "from-accent to-primary",
    },
    {
      icon: Users,
      title: "Collaboration",
      description: "We believe in fostering strong connections between students, advisors, and institutions.",
      gradient: "from-primary to-accent",
    },
  ]

  const stats = [
    { icon: Users, value: "50,000+", label: "Active Students" },
    { icon: Award, value: "500+", label: "Partner Universities" },
    { icon: TrendingUp, value: "98%", label: "Satisfaction Rate" },
    { icon: Globe, value: "40+", label: "Countries" },
  ]

  const team = [
    { role: "Founded", year: "2020", description: "Started with a vision to transform academic planning" },
    { role: "Mission", year: "Today", description: "Empowering students worldwide with intelligent planning tools" },
    { role: "Vision", year: "Future", description: "Becoming the #1 platform for academic success globally" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 gradient-animate" />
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
          className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-accent/20 via-primary/15 to-transparent rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 15, repeat: Number.POSITIVE_INFINITY, delay: 2 }}
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="container mx-auto px-4 lg:px-8 relative z-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 rounded-full mb-8 border border-primary/20"
            >
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">About Us</span>
            </motion.div>

            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance mb-6 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Transforming Academic Planning with{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent gradient-animate">
                AI & Innovation
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground text-pretty mb-12 max-w-3xl mx-auto">
              We're on a mission to empower students and advisors with intelligent tools that make academic planning
              effortless, efficient, and effective.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" asChild className="bg-gradient-to-r from-primary via-secondary to-primary gradient-animate">
                  <Link href="/signup">
                    Join Our Mission
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/contact">Contact Us</Link>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>


      {/* Story Section */}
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
              <BookOpen className="h-4 w-4 mr-2" />
              Our Journey
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Our Story
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From a simple idea to transforming academic planning worldwide
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Card className="border-2 shadow-xl">
                <CardContent className="p-8">
                  <div className="space-y-6 text-base text-muted-foreground text-pretty leading-relaxed">
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 }}
                    >
                      Found On Campus was born from a simple observation: academic planning was unnecessarily complex,
                      time-consuming, and stressful for both students and advisors.
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 }}
                    >
                      We set out to change that by building an intelligent platform that combines the power of AI with
                      intuitive design, making course planning, assignment tracking, and advisor collaboration seamless.
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 }}
                      className="font-semibold text-foreground"
                    >
                      Today, we're proud to serve thousands of students and hundreds of institutions worldwide, helping them
                      achieve academic success through smarter planning.
                    </motion.p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {team.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2, type: "spring", stiffness: 100 }}
                  whileHover={{ x: 8, scale: 1.02 }}
                >
                  <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <CardContent className="p-6 relative z-10">
                      <div className="flex items-start gap-4">
                        <motion.div
                          whileHover={{ rotate: 360, scale: 1.1 }}
                          transition={{ duration: 0.6 }}
                          className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-white font-bold text-lg shadow-lg shrink-0"
                        >
                          {index + 1}
                        </motion.div>
                        <div className="flex-1">
                          <Badge className="mb-2 bg-primary/10 text-primary border-primary/20">
                            {item.year}
                          </Badge>
                          <h3 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-heading)" }}>
                            {item.role}
                          </h3>
                          <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 lg:py-32 bg-muted/30 relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20">
              <Heart className="h-4 w-4 mr-2" />
              Our Foundation
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Our Core Values
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
              The principles that guide everything we do and shape our mission
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                whileHover={{ y: -12, scale: 1.03 }}
                className="h-full"
              >
                <Card className="h-full border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl relative overflow-hidden group">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${value.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                  />
                  <CardContent className="p-8 relative z-10">
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.2 }}
                      transition={{ duration: 0.6 }}
                      className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-6 shadow-xl`}
                    >
                      <value.icon className="h-8 w-8 text-white" />
                    </motion.div>

                    <h3 className="text-xl font-bold mb-4 text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                      {value.title}
                    </h3>
                    <p className="text-muted-foreground text-pretty leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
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
              <Rocket className="h-20 w-20 text-white mx-auto mb-8" />
            </motion.div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-white text-balance mb-6 leading-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Join Us on Our Mission
            </h2>
            <p className="text-lg lg:text-xl text-white/95 text-pretty max-w-2xl mx-auto mb-10">
              Whether you're a student looking to excel or an advisor seeking better tools, we're here to help you
              succeed. Let's transform academic planning together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" variant="secondary" asChild className="shadow-2xl bg-white text-primary hover:bg-white/90">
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
                  <Link href="/contact">Contact Us</Link>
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
