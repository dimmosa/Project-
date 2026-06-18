"use client"

import { motion } from "framer-motion"
import { GraduationCap, Clock, CheckCircle2, Mail, ShieldCheck, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function PendingApprovalPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px] animate-pulse" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-2xl relative z-10"
            >
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
                        <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary group-hover:rotate-12 transition-transform duration-300">
                            <GraduationCap className="h-8 w-8 text-white" />
                        </div>
                        <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                            Found On Campus
                        </span>
                    </Link>
                    <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
                        Application Under Review
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Your registration has been submitted successfully. We're verifying your details.
                    </p>
                </div>

                <Card className="border-2 shadow-2xl bg-card/50 backdrop-blur-md overflow-hidden">
                    <CardContent className="p-8 lg:p-12">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative mb-8">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-[-10px] border-2 border-dashed border-primary/30 rounded-full"
                                />
                                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center relative z-10">
                                    <Clock className="h-12 w-12 text-primary animate-pulse" />
                                </div>
                            </div>

                            <h2 className="text-2xl font-bold mb-6">What happens next?</h2>

                            <div className="grid gap-6 w-full text-left">
                                {[
                                    {
                                        icon: ShieldCheck,
                                        title: "Advisor Verification",
                                        desc: "An advisor from your department will review your academic information."
                                    },
                                    {
                                        icon: Mail,
                                        title: "Email Notification",
                                        desc: "You'll receive an email as soon as your account has been activated."
                                    },
                                    {
                                        icon: CheckCircle2,
                                        title: "Instant Access",
                                        desc: "Once approved, you can log in and start planning your semester immediately."
                                    }
                                ].map((step, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2 + i * 0.1 }}
                                        className="flex gap-4 p-4 rounded-xl bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
                                    >
                                        <div className="p-2 h-fit rounded-lg bg-primary/10">
                                            <step.icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold mb-1">{step.title}</h3>
                                            <p className="text-sm text-muted-foreground">{step.desc}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="mt-10 pt-8 border-t w-full flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Button asChild variant="outline" className="w-full sm:w-auto">
                                    <Link href="/">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        Back to Home
                                    </Link>
                                </Button>
                                <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg">
                                    Contact Support
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                    Typically approved within 24 hours. Check your inbox for updates.
                </p>
            </motion.div>
        </div>
    )
}
