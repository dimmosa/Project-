"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
    Settings,
    User,
    Mail,
    Phone,
    Building,
    Save,
    Loader2,
} from "lucide-react"

const PHONE_MAX_DIGITS = 15

function digitsOnly(value: string) {
    return value.replace(/\D/g, "").slice(0, PHONE_MAX_DIGITS)
}

export default function SettingsPage() {
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [profileData, setProfileData] = useState({
        name: "",
        email: "",
        phone: "",
        department: "",
        office: "",
        bio: "",
    })

    const fetchProfile = useCallback(async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            const data = await response.json()
            if (response.ok) {
                const rawPhone = data.phone != null ? String(data.phone) : ""
                setProfileData({
                    name: data.full_name || "",
                    email: data.email || "",
                    phone: digitsOnly(rawPhone),
                    department: data.department || "",
                    office: data.office || "",
                    bio: data.bio || "",
                })
            } else {
                toast.error(data.message || "Failed to fetch profile")
            }
        } catch {
            toast.error("Error connecting to server")
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchProfile()
    }, [fetchProfile])

    const handleSaveSettings = async () => {
        if (profileData.phone && profileData.phone.length < 7) {
            toast.error("Phone must have at least 7 digits (or leave empty).")
            return
        }
        setIsSaving(true)
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    fullName: profileData.name.trim(),
                    phone: profileData.phone.trim() || "",
                    office: profileData.office.trim() || "",
                    bio: profileData.bio.trim() || "",
                }),
            })
            const data = await response.json()
            if (response.ok) {
                toast.success("Settings updated successfully!")
                const user = JSON.parse(localStorage.getItem("user") || "{}")
                localStorage.setItem(
                    "user",
                    JSON.stringify({ ...user, fullName: profileData.name.trim() })
                )
                window.dispatchEvent(new Event("advisor-user-updated"))
                if (data.user?.phone != null) {
                    setProfileData((prev) => ({
                        ...prev,
                        phone: digitsOnly(String(data.user.phone)),
                    }))
                }
            } else {
                toast.error(data.message || "Failed to update settings")
            }
        } catch {
            toast.error("Error connecting to server")
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="text-sm font-medium">Loading settings…</span>
            </div>
        )
    }

    return (
        <div className="p-2 lg:p-4 space-y-6 mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 p-10 border-2 border-primary/20 shadow-2xl">
                    <div className="absolute top-0 right-0 w-[45%] h-full bg-primary/10 blur-[100px] pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                                <Settings className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <h1
                                    className="text-2xl lg:text-3xl font-black tracking-tighter"
                                    style={{ fontFamily: "var(--font-heading)" }}
                                >
                                    Settings & Preferences
                                </h1>
                                <p className="text-muted-foreground font-medium">
                                    Manage your advisor profile and office accessibility
                                </p>
                            </div>
                        </div>
                        <Button
                            onClick={handleSaveSettings}
                            disabled={isSaving}
                            className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Saving…
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-5 w-5" /> Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                <Card className="border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/40 backdrop-blur-sm">
                    <CardHeader className="p-8 border-b border-border/40">
                        <CardTitle className="text-2xl font-black">Advisor Identity</CardTitle>
                        <CardDescription className="font-medium text-muted-foreground">
                            Update your personal and academic credentials
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Full Name
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        value={profileData.name}
                                        onChange={(e) =>
                                            setProfileData({ ...profileData, name: e.target.value })
                                        }
                                        className="pl-12 h-14 text-base rounded-2xl border-2"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Email Address
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        value={profileData.email}
                                        disabled
                                        className="pl-12 h-14 text-base rounded-2xl border-2 bg-muted/30"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Department
                                </Label>
                                <Input
                                    value={profileData.department}
                                    readOnly
                                    aria-readonly="true"
                                    className="h-14 text-base rounded-2xl border-2 bg-muted/30 cursor-not-allowed"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Assigned at registration. Contact an administrator to change it.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Contact Phone
                                </Label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        value={profileData.phone}
                                        inputMode="numeric"
                                        autoComplete="tel"
                                        maxLength={PHONE_MAX_DIGITS}
                                        onChange={(e) =>
                                            setProfileData({
                                                ...profileData,
                                                phone: digitsOnly(e.target.value),
                                            })
                                        }
                                        className="pl-12 h-14 text-base rounded-2xl border-2 tabular-nums"
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    7–15 digits. No letters or symbols.
                                </p>
                            </div>

                            <div className="md:col-span-2 space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Office Location
                                </Label>
                                <div className="relative">
                                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        value={profileData.office}
                                        onChange={(e) =>
                                            setProfileData({ ...profileData, office: e.target.value })
                                        }
                                        className="pl-12 h-14 text-base rounded-2xl border-2"
                                        placeholder="e.g. Engineering Building, Room 305"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 space-y-3">
                                <Label className="font-black text-[10px] uppercase tracking-[0.2em] opacity-40">
                                    Professional Bio
                                </Label>
                                <Textarea
                                    value={profileData.bio}
                                    onChange={(e) =>
                                        setProfileData({ ...profileData, bio: e.target.value })
                                    }
                                    rows={4}
                                    className="text-base rounded-2xl border-2 resize-none"
                                    placeholder="Tell students about your advising focus..."
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    )
}
