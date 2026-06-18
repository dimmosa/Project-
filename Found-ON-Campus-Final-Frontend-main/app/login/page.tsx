"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  GraduationCap,
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  Target,
  ArrowRight
} from "lucide-react"
import { toast } from "sonner"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`Welcome back, ${data.user.fullName}!`);
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.role === "advisor") {
          router.push("/advisor-dashboard");
        } else {
          router.push("/dashboard");
        }
      } else {
        // Specific case for pending approval
        if (response.status === 403 && data.status === 'pending') {
          toast.info(data.message);
          router.push("/pending-approval");
        } else {
          setError(data.message || "Authentication failed.");
          toast.error(data.message || "Access denied.");
        }
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Could not connect to the server. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 overflow-hidden">
      {/* Left Side - Visual/Branding */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary via-secondary to-accent gradient-animate relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
        <div className="absolute top-0 right-0 w-[60%] h-full bg-primary/20 blur-[120px] pointer-events-none" />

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
            <span className="text-3xl font-black tracking-tighter">Found On Campus</span>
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
            Access Your <br />
            <span className="text-white/60 text-5xl">Strategic Dashboard</span>
          </h1>
          <p className="text-xl text-white/90 leading-relaxed font-medium max-w-lg mb-8">
            Continue optimizing your academic trajectory with real-time advisor collaboration and AI-driven insights.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20">
              <ShieldCheck className="h-8 w-8 text-white mb-4" />
              <h4 className="font-bold text-white uppercase text-xs tracking-widest mb-1">Encrypted</h4>
              <p className="text-white/60 text-xs">Secure Academic Data</p>
            </div>
            <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20">
              <Target className="h-8 w-8 text-white mb-4" />
              <h4 className="font-bold text-white uppercase text-xs tracking-widest mb-1">Aligned</h4>
              <p className="text-white/60 text-xs">Career-Path Syncing</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative z-10 flex items-center justify-between"
        >
          <div className="flex gap-10">
            <div>
              <div className="text-4xl font-black text-white mb-1">15k</div>
              <div className="text-white/60 text-[10px] font-black uppercase tracking-widest">Global Students</div>
            </div>
            <div>
              <div className="text-4xl font-black text-white mb-1">94%</div>
              <div className="text-white/60 text-[10px] font-black uppercase tracking-widest">Goal Alignment</div>
            </div>
          </div>
          <p className="text-white/40 text-[10px] font-black uppercase tracking-widest max-w-[150px] text-right">
            Institutional Grade Security Model 4.0
          </p>
        </motion.div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex items-center justify-center p-8 bg-background relative overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md space-y-8"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground hover:text-primary mb-2 transition-all group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>

          <div>
            <h2 className="text-4xl font-black mb-2 tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
              Identity Verification
            </h2>
            <p className="text-muted-foreground font-medium">Re-enter your academic environment</p>
          </div>

          <Card className="border-2 shadow-2xl rounded-[2.5rem] bg-card/40 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-10">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-black uppercase tracking-widest"
                  >
                    {error}
                  </motion.div>
                )}

                <div className="space-y-3">
                  <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Portal Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="you@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 h-14 text-base rounded-2xl border-2"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">Access Key</Label>
                    <Link href="/forgot-password" className="text-[10px] text-primary hover:underline font-black uppercase tracking-widest">
                      Recovery?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter Access Key"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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

                <Button
                  type="submit"
                  className="w-full h-14 bg-primary text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all"
                  disabled={isLoading}
                >
                  {isLoading ?
                    <span className="flex items-center gap-2">
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                      Authenticating...
                    </span> : "Authorize Entrance"}
                </Button>
              </form>

              <div className="mt-10 text-center">
                <span className="text-muted-foreground font-medium">New Student Candidate? </span>
                <Link href="/signup" className="text-primary font-black uppercase tracking-tighter hover:underline">
                  Initiate Signup
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-between items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>AI Core 4.2</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
