"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  GraduationCap,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Building,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  Target,
  Sparkles,
  BookOpen,
  Briefcase,
  CheckCircle2
} from "lucide-react"
import { toast } from "sonner"

export default function SignupPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    department: "Information Systems",
    major: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const totalSteps = 2

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          department: formData.department,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || "Registration successful!");
        if (formData.role === "student") {
          router.push("/pending-approval");
        } else {
          router.push("/login");
        }
      } else {
        toast.error(data.message || "An error occurred during registration.");
      }
    } catch (err) {
      console.error("Signup error:", err);
      toast.error("Could not connect to the server. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 overflow-hidden">
      {/* Left Side - Visual/Branding */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary via-secondary to-accent gradient-animate relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[50%] h-full bg-white/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[50%] h-full bg-black/5 blur-[100px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <Link href="/" className="flex items-center gap-3 text-white group">
            <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
              <GraduationCap className="h-12 w-12" />
            </motion.div>
            <span className="text-3xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>Found On Campus</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10"
        >
          <h1
            className="text-6xl font-black text-white mb-6 leading-tight tracking-tighter"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Orchestrate Your <br />
            <span className="text-white/60">Academic Future</span>
          </h1>
          <p className="text-xl text-white/90 leading-relaxed mb-10 max-w-lg font-medium">
            The industry-leading AI Study Planner. Join a ecosystem designed for peak academic performance and strategic career mapping.
          </p>
          <div className="space-y-6">
            {[
              "AI-Powered Syllabus Extraction",
              "Synchronized Advisor Collaboration",
              "Predictive GPA Modeling",
              "Circadian Study Optimization"
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="flex items-center gap-4 text-white"
              >
                <div className="h-10 w-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md shadow-xl border border-white/30">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <span className="text-lg font-bold">{feature}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="relative z-10 p-6 rounded-[2rem] bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
        >
          <p className="text-white/80 text-lg italic leading-relaxed">
            "Found On Campus didn't just help me study; it gave me a strategy. I secured my dream internship at Google while maintaining a 3.96 GPA."
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
            <div>
              <p className="font-black text-white text-sm">Marcus Chen</p>
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest">CS Graduate '25</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="flex items-center justify-center p-8 bg-background relative overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-lg space-y-8 py-10"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground hover:text-primary mb-2 transition-all group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Portal
          </Link>

          <div>
            <h2 className="text-4xl font-black mb-2 tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
              Initialize Account
            </h2>
            <p className="text-muted-foreground font-medium">Step {currentStep} of {totalSteps}: {
              currentStep === 1 ? "Identity & Core Meta" :
                "Security & Access"
            }</p>
          </div>

          {/* Progress Indicator */}
          <div className="flex gap-2">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full transition-all duration-500 ${currentStep >= s ? "bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]" : "bg-muted"
                  }`}
              />
            ))}
          </div>

          <Card className="border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/40 backdrop-blur-sm">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <AnimatePresence mode="wait">
                  {/* Step 1: Core Identity */}
                  {currentStep === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      {/* <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Portal Role</Label>
                        <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                          <SelectTrigger className="h-14 text-base rounded-2xl border-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl">
                            <SelectItem value="student">Strategic Student</SelectItem>
                            <SelectItem value="advisor">Academic Advisor / HOD</SelectItem>
                          </SelectContent>
                        </Select>
                      </div> */}

                      <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="e.g. Alexander Pierce"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            className="pl-12 h-14 text-base rounded-2xl border-2"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Academic Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            type="email"
                            placeholder="name@university.edu"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="pl-12 h-14 text-base rounded-2xl border-2"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Department</Label>
                        <Select
                          value={formData.department}
                          onValueChange={(value) => setFormData({ ...formData, department: value })}
                        >
                          <SelectTrigger className="h-14 text-base rounded-2xl border-2">
                            <SelectValue placeholder="Select Department" />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl">
                            <SelectItem value="Information Systems">Information Systems</SelectItem>
                            <SelectItem value="Computer Science">Computer Science</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                          type="button"
                          onClick={nextStep}
                          className="w-full h-14 bg-primary text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all"
                          disabled={!formData.fullName || !formData.email}
                        >
                        Proceed to Security
                        <ChevronRight className="ml-2 h-5 w-5" />
                      </Button>
                    </motion.div>
                  )}

                  {/* Step 2: Access & Security */}
                  {currentStep === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Access Key (Password)</Label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Minimum 10 characters"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="pl-12 pr-12 h-14 text-base rounded-2xl border-2"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Confirm Entrance</Label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Re-type access key"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="pl-12 pr-12 h-14 text-base rounded-2xl border-2"
                            required
                          />
                        </div>
                        {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
                          <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-2 px-2">Key Mismatch Detected</p>
                        )}
                      </div>

                      <div className="flex gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={prevStep}
                          className="h-14 w-14 rounded-2xl border-2 shrink-0"
                        >
                          <ChevronLeft className="h-6 w-6" />
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 h-14 bg-gradient-to-r from-primary to-secondary text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all"
                          disabled={!formData.password || formData.password !== formData.confirmPassword || isLoading}
                        >
                          {isLoading ? "Executing..." : "Finalize Infrastructure"}
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground font-medium">
            Already authenticated? <Link href="/login" className="text-primary font-black uppercase tracking-tighter hover:underline">Sign In Here</Link>
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4 text-[10px] font-black uppercase tracking-[0.25em] opacity-30">
            <span>Terms of Intel</span>
            <span>Privacy Protocols</span>
            <span>Security Manifest</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
