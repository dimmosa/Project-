"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  User,
  Save,
  GraduationCap,
  Sparkles,
  Mail,
  Camera,
  Loader2,
  Upload,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    major: "",
    specialization: "",
    university: "",
  })

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [showAvatarDialog, setShowAvatarDialog] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setProfile({
          fullName: data.full_name || "",
          email: data.email || "",
          major: data.department || data.major || "",
          specialization: data.specialization || "",
          university: data.university || "",
        })
      } else {
        toast.error("Failed to load profile")
      }
    } catch (err) {
      toast.error("Error connecting to server")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: profile.fullName,
          major: profile.major,
          specialization: profile.specialization,
          university: profile.university,
        })
      })
      const data = await response.json()
      if (response.ok) {
        toast.success("Settings updated successfully!")
        const user = JSON.parse(localStorage.getItem("user") || "{}")
        localStorage.setItem("user", JSON.stringify({ ...user, fullName: profile.fullName }))
      } else {
        toast.error(data.message || "Failed to save settings")
      }
    } catch (err) {
      toast.error("Error connecting to server")
    } finally {
      setIsSaving(false)
    }
  }

  const handleAvatarUpload = () => {
    setIsUploading(true)
    setTimeout(() => {
      setIsUploading(false)
      setShowAvatarDialog(false)
      toast.success("Profile picture updated!")
    }, 2000)
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading student settings...</div>
  }

  return (
    <div className="p-2 lg:p-4 space-y-8 mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -mr-32 -mt-32 animate-pulse" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                <Sparkles className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-2" style={{ fontFamily: "var(--font-heading)" }}>
                  Settings & Personalization
                </h1>
                <p className="text-lg text-muted-foreground">
                  Tailor your academic profile and preferences.
                </p>
              </div>
            </div>

            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="h-14 px-8 bg-gradient-to-r from-primary to-secondary text-white font-bold text-sm rounded-2xl shadow-xl hover:opacity-90 transition-all hover:scale-105"
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="mr-2 h-5 w-5" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="h-full border-2 shadow-xl bg-card/50 backdrop-blur-sm overflow-hidden">
                <div className="p-8 flex flex-col items-center text-center space-y-6">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                    <div className="h-32 w-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-4xl font-bold shadow-2xl relative z-10 border-4 border-background">
                      {profile.fullName.split(" ").map(n => n[0]).join("")}
                    </div>

                    <Dialog open={showAvatarDialog} onOpenChange={setShowAvatarDialog}>
                      <DialogTrigger asChild>
                        <Button size="icon" variant="secondary" className="absolute bottom-0 right-0 h-10 w-10 rounded-full shadow-lg border-2 border-background z-20 hover:scale-110 transition-transform">
                          <Camera className="h-5 w-5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[400px] rounded-[2rem] border-2 shadow-2xl">
                        <DialogHeader>
                          <DialogTitle className="text-lg font-bold">Update Photo</DialogTitle>
                          <DialogDescription>Upload a professional photo for your student profile.</DialogDescription>
                        </DialogHeader>
                        <div className="py-10 flex flex-col items-center space-y-6">
                          <div className="h-32 w-32 rounded-full bg-muted flex items-center justify-center border-4 border-dashed border-primary/30">
                            <Camera className="h-10 w-10 text-muted-foreground" />
                          </div>
                          <Button className="w-full bg-muted hover:bg-muted/80 text-foreground font-bold h-12 rounded-xl">
                            Browse Computer
                          </Button>
                        </div>
                        <DialogFooter>
                          <Button onClick={handleAvatarUpload} disabled={isUploading} className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg">
                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
                            {isUploading ? "Uploading..." : "Save Picture"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{profile.fullName}</h3>
                    <p className="text-muted-foreground">{profile.email}</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="px-3 py-1 font-semibold">{profile.major}</Badge>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-8">
              <Card className="border-2 shadow-xl bg-card/50 backdrop-blur-sm">
                <CardHeader className="border-b bg-muted/30">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Account Details
                  </CardTitle>
                  <CardDescription>Update your personal and academic identification</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="font-bold opacity-70">Full Name</Label>
                      <Input
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        className="h-12 text-base bg-muted/20"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="font-bold opacity-70">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input value={profile.email} disabled className="h-12 pl-12 text-base bg-muted/50 opacity-60" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="font-bold opacity-70">Major / Department</Label>
                        <Badge variant="outline" className="text-[9px] uppercase tracking-tighter opacity-50">Locked</Badge>
                      </div>
                      <Select value={profile.major} disabled onValueChange={(v) => setProfile({ ...profile, major: v })}>
                        <SelectTrigger className="h-12 bg-muted/50 text-base opacity-60">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Computer Science">Computer Science</SelectItem>
                          <SelectItem value="Information Systems">Information Systems</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="font-bold opacity-70">Specialization</Label>
                      <Input
                        value={profile.specialization}
                        onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                        className="h-12 text-base bg-muted/20"
                        placeholder="e.g. AI, Cyber Security"
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="font-bold opacity-70">University</Label>
                        <Badge variant="outline" className="text-[9px] uppercase tracking-tighter opacity-50">Locked</Badge>
                      </div>
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input value={profile.university} disabled className="h-12 pl-12 text-base bg-muted/50 opacity-60" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
