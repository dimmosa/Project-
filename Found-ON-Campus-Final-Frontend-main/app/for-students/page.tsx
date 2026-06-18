"use client"

import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import {
  Calendar,
  CheckCircle,
  Clock,
  LineChart,
  Sparkles,
  Target,
  Zap,
  Brain,
  Users,
  Award,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  Rocket,
  ChevronRight,
  Star,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useRef, useState } from "react"

export default function ForStudentsPage() {
  const containerRef = useRef(null)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })

  const heroY = useTransform(scrollYProgress, [0, 1], [0, -50])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const [currentFeature, setCurrentFeature] = useState(0)

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Recommendations",
      description: "Get intelligent course suggestions based on your academic history, interests, and career goals.",
      gradient: "from-primary via-accent to-secondary",
    },
    {
      icon: Calendar,
      title: "Smart Course Planning",
      description:
        "Plan your entire academic journey with an intuitive drag-and-drop interface and conflict detection.",
      gradient: "from-secondary via-primary to-accent",
    },
    {
      icon: CheckCircle,
      title: "Assignment Tracking",
      description: "Never miss a deadline with our comprehensive assignment and task management system.",
      gradient: "from-accent via-secondary to-primary",
    },
    {
      icon: LineChart,
      title: "Progress Analytics",
      description: "Visualize your academic progress with detailed charts and performance insights.",
      gradient: "from-primary via-secondary to-accent",
    },
    {
      icon: Target,
      title: "Goal Setting",
      description: "Set and track your academic goals with milestone tracking and achievement rewards.",
      gradient: "from-secondary via-accent to-primary",
    },
    {
      icon: Users,
      title: "Advisor Collaboration",
      description: "Seamlessly communicate with your advisors and get approvals for course registrations.",
      gradient: "from-accent via-primary to-secondary",
    },
  ]

  const benefits = [
    { icon: Zap, title: "Save Time", description: "Reduce course planning time by 75%" },
    { icon: Target, title: "Stay Organized", description: "Keep track of all assignments in one place" },
    { icon: TrendingUp, title: "Improve Grades", description: "Better planning leads to better performance" },
    { icon: Award, title: "Graduate Faster", description: "Optimize your path to graduation" },
  ]

  return (
    <div ref={containerRef} className="min-h-screen bg-background">
      <Header />

      {/* Hero Section with Parallax */}
      <motion.section
        ref={heroRef}
        style={{ y: heroY, opacity: heroOpacity }}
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
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/10 rounded-full mb-8 border border-primary/20"
              >
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-sm font-medium text-primary">For Students</span>
              </motion.div>

              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance mb-6 leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Your Academic Success,{" "}
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent gradient-animate">
                  Simplified
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground text-pretty mb-10">
                Take control of your academic journey with AI-powered course planning, smart assignment tracking, and
                real-time progress analytics.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    asChild
                    className="w-full sm:w-auto bg-gradient-to-r from-primary via-secondary to-primary gradient-animate"
                  >
                    <Link href="/signup">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" variant="outline" asChild className="w-full sm:w-auto bg-transparent">
                    <Link href="/features">Explore Features</Link>
                  </Button>
                </motion.div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border/50">
                <div>
                  <div className="text-2xl font-bold text-foreground">75%</div>
                  <div className="text-xs text-muted-foreground">Time Saved</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">4.9</div>
                  <div className="text-xs text-muted-foreground">Rating</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">50K+</div>
                  <div className="text-xs text-muted-foreground">Students</div>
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
                  src="/students-studying-campus.jpg"
                  alt="Students studying together"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Features Slider Section */}
      <section className="py-20 lg:py-32 relative overflow-hidden">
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
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Everything You Need to Succeed
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
              Powerful tools designed specifically for students to manage their academic life efficiently
            </p>
          </motion.div>

          {/* Feature Slider */}
          <div className="max-w-5xl mx-auto px-8 md:px-12 py-4 overflow-visible">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full overflow-visible"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {features.map((feature, index) => (
                  <CarouselItem key={index} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                    <div className="h-full p-3">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -8, scale: 1.05 }}
                        className="h-full"
                      >
                        <div className="h-full p-8 rounded-2xl bg-gradient-to-br from-background via-muted/30 to-background border-2 border-border/50 hover:border-primary/50 transition-all duration-300 relative overflow-visible group shadow-lg hover:shadow-2xl">
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`}
                          />
                          <div className="relative z-10">
                            <motion.div
                              whileHover={{ rotate: 360, scale: 1.2 }}
                              transition={{ duration: 0.6 }}
                              className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-xl`}
                            >
                              <feature.icon className="h-8 w-8 text-white" />
                            </motion.div>
                            <h3 className="text-xl font-bold mb-4 text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                              {feature.title}
                            </h3>
                            <p className="text-muted-foreground text-pretty leading-relaxed">{feature.description}</p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden md:flex -left-12" />
              <CarouselNext className="hidden md:flex -right-12" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* Benefits Section - Unique Design */}
      <section className="py-20 lg:py-32 bg-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20">
              <Star className="h-4 w-4 mr-2" />
              Student Benefits
            </Badge>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-balance mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Why Students Love Us
            </h2>
            <p className="text-base lg:text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
              Join thousands of students who have transformed their academic experience
            </p>
          </motion.div>

          {/* Benefits Grid with Unique Layout */}
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                  whileHover={{ x: index % 2 === 0 ? 8 : -8, scale: 1.02 }}
                  className="group"
                >
                  <div className="relative">
                    {/* Background gradient effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Main content */}
                    <div className="relative bg-background/80 backdrop-blur-sm border-2 border-border/50 rounded-3xl p-8 lg:p-10 hover:border-primary/50 transition-all duration-300">
                      <div className="flex items-start gap-6">
                        {/* Icon on left */}
                        <motion.div
                          whileHover={{ rotate: 360, scale: 1.15 }}
                          transition={{ duration: 0.6 }}
                          className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center flex-shrink-0 shadow-xl"
                        >
                          <benefit.icon className="h-10 w-10 text-white" />
                        </motion.div>

                        {/* Content on right */}
                        <div className="flex-1">
                          <h3
                            className="text-2xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors"
                            style={{ fontFamily: "var(--font-heading)" }}
                          >
                            {benefit.title}
                          </h3>
                          <p className="text-muted-foreground leading-relaxed text-lg">
                            {benefit.description}
                          </p>

                          {/* Decorative line */}
                          <div className="mt-6 h-1 w-0 bg-gradient-to-r from-primary to-secondary group-hover:w-full transition-all duration-500 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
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
              Ready to Transform Your Academic Journey?
            </h2>
            <p className="text-lg lg:text-xl text-white/95 text-pretty max-w-2xl mx-auto mb-10">
              Join thousands of students who are already experiencing academic success with our platform. Start your free trial today.
            </p>
            <motion.div whileHover={{ scale: 1.1, y: -3 }} whileTap={{ scale: 0.95 }}>
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="shadow-2xl bg-white text-primary hover:bg-white/90"
              >
                <Link href="/signup">
                  Join Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
