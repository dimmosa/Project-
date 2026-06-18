"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { GraduationCap, ArrowLeft, Mail, CheckCircle2 } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setEmailSent(true)
    }, 1500)
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side - Visual/Branding */}
      <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-accent via-primary to-secondary gradient-animate relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/abstract-academic-pattern.jpg')] opacity-10 bg-cover bg-center" />

        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <Link href="/" className="flex items-center gap-3 text-white mb-12 group">
            <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
              <GraduationCap className="h-10 w-10" />
            </motion.div>
            <span className="text-3xl font-bold">Found On Campus</span>
          </Link>

          <h1
            className="text-5xl font-bold text-white mb-6 leading-tight"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Need Help Getting Back In?
          </h1>
          <p className="text-xl text-white/90 leading-relaxed">
            Don't worry! We'll send you a secure link to reset your password and get you back to planning your academic
            success.
          </p>
        </motion.div>
      </div>

      {/* Right Side - Reset Form */}
      <div className="flex items-center justify-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <GraduationCap className="h-10 w-10 text-primary" />
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              Found On Campus
            </span>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              Reset Password
            </h2>
            <p className="text-muted-foreground">
              {emailSent ? "Check your email for the reset link" : "Enter your email to receive a reset link"}
            </p>
          </div>

          <Card className="border-2 shadow-xl">
            <CardContent className="p-8">
              {emailSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-secondary/20 to-primary/20 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="h-10 w-10 text-secondary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">Email Sent!</h3>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    We've sent password reset instructions to
                  </p>
                  <p className="font-semibold text-lg mb-6">{email}</p>
                  <p className="text-sm text-muted-foreground mb-8">
                    The link will expire in 1 hour. Didn't receive it? Check your spam folder.
                  </p>
                  <Button variant="outline" className="w-full h-12 bg-transparent" onClick={() => setEmailSent(false)}>
                    Try Another Email
                  </Button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-base">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@university.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 h-12 text-base"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              )}

              {!emailSent && (
                <div className="mt-8 text-center">
                  <span className="text-muted-foreground">Remember your password? </span>
                  <Link href="/login" className="text-primary font-semibold hover:underline">
                    Sign In
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {!emailSent && (
            <div className="mt-8 p-4 bg-muted/50 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground text-center">
                For security, the reset link expires in 1 hour. Contact support if you need help.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
