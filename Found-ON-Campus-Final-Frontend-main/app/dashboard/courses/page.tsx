"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
  BookOpen,
  Plus,
  MoreVertical,
  FileText,
  Image as ImageIcon,
  File as FileIcon,
  Trash2,
  Edit,
  ChevronRight,
  Loader2,
  ArrowLeft,
  Upload,
  FileUp,
  StickyNote,
  ExternalLink,
  Download,
  AlertCircle,
  LayoutGrid,
  Calendar,
  Layers
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Course {
  id: number
  name: string
  description: string
  created_at: string
}

interface Content {
  id: number
  course_id: number
  type: "note" | "image" | "pdf" | "word"
  title: string
  content: string
  file_url: string
  created_at: string
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [courseContent, setCourseContent] = useState<Content[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isContentLoading, setIsContentLoading] = useState(false)

  // Modals
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [showContentModal, setShowContentModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [editingContent, setEditingContent] = useState<Content | null>(null)

  // Delete Confirmation States
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ id: number, type: 'course' | 'content' } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Form States
  const [courseName, setCourseName] = useState("")
  const [courseDesc, setCourseDesc] = useState("")
  const [contentType, setContentType] = useState<"note" | "image" | "pdf" | "word">("note")
  const [contentTitle, setContentTitle] = useState("")
  const [contentBody, setContentBody] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setCourses(data)
    } catch (err) {
      toast.error("Failed to load courses")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchContent = async (courseId: number) => {
    setIsContentLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course/${courseId}/content`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setCourseContent(data)
    } catch (err) {
      toast.error("Failed to load content")
    } finally {
      setIsContentLoading(false)
    }
  }

  const handleSaveCourse = async () => {
    if (!courseName) return toast.error("Course name is required")
    setIsSaving(true)
    try {
      const token = localStorage.getItem("token")
      const url = editingCourse
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/student-course/${editingCourse.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/student-course`

      const response = await fetch(url, {
        method: editingCourse ? "PUT" : "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: courseName, description: courseDesc })
      })

      if (response.ok) {
        toast.success(editingCourse ? "Course updated" : "Course added")
        fetchCourses()
        setShowCourseModal(false)
        setEditingCourse(null)
        setCourseName("")
        setCourseDesc("")
      }
    } catch (err) {
      toast.error("Operation failed")
    } finally {
      setIsSaving(false)
    }
  }

  const triggerDelete = (id: number, type: 'course' | 'content') => {
    setDeleteTarget({ id, type })
    setShowDeleteConfirm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const { id, type } = deleteTarget
    setIsDeleting(true)
    
    try {
      const token = localStorage.getItem("token")
      const url = type === 'course' 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/student-course/${id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/student-course/content/${id}`

      const response = await fetch(url, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
      
      if (response.ok) {
        if (type === 'course') {
          setCourses(courses.filter(c => c.id !== id))
          if (selectedCourse?.id === id) setSelectedCourse(null)
          toast.info("Course deleted successfully")
        } else {
          setCourseContent(courseContent.filter(c => c.id !== id))
          toast.info("Content removed successfully")
        }
        setShowDeleteConfirm(false)
      } else {
        toast.error("Deletion failed")
      }
    } catch (err) {
      toast.error("Delete operation failed")
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  const handleDeleteCourse = async (id: number) => {
    triggerDelete(id, 'course')
  }

  const handleSaveContent = async () => {
    if (!contentTitle) return toast.error("Title is required")
    if (contentType === "note" && !contentBody) return toast.error("Note content is required")
    if (contentType !== "note" && !selectedFile && !editingContent) return toast.error("Please select a file")

    setIsSaving(true)
    try {
      const token = localStorage.getItem("token")
      const formData = new FormData()
      formData.append("title", contentTitle)
      formData.append("type", contentType)
      if (contentType === "note") formData.append("content", contentBody)
      if (selectedFile) formData.append("file", selectedFile)

      const url = editingContent
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/student-course/content/${editingContent.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/student-course/${selectedCourse?.id}/content`

      const response = await fetch(url, {
        method: editingContent ? "PUT" : "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })

      if (response.ok) {
        toast.success(editingContent ? "Content updated" : "Content added")
        fetchContent(selectedCourse!.id)
        setShowContentModal(false)
        resetContentForm()
      }
    } catch (err) {
      toast.error("Operation failed")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteContent = async (id: number) => {
    triggerDelete(id, 'content')
  }

  const resetContentForm = () => {
    setEditingContent(null)
    setContentTitle("")
    setContentBody("")
    setSelectedFile(null)
    setContentType("note")
  }

  const openCourse = (course: Course) => {
    setSelectedCourse(course)
    fetchContent(course.id)
  }

  return (
    <div className="p-4 lg:p-8 space-y-10 mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCourse ? "course-detail" : "course-list"}
          initial={{ opacity: 0, x: selectedCourse ? 20 : -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: selectedCourse ? -20 : 20 }}
          transition={{ duration: 0.3 }}
          className="space-y-10"
        >
          {/* Header Section */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 rounded-[3rem] blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-card/40 backdrop-blur-3xl border border-white/20 p-10 shadow-2xl">
              <div className="absolute top-0 right-0 w-[40%] h-full bg-primary/5 blur-[100px] pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-primary to-accent shadow-xl shadow-primary/20 text-white">
                    {selectedCourse ? <BookOpen className="h-8 w-8" /> : <LayoutGrid className="h-8 w-8" />}
                  </div>
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                      {selectedCourse ? selectedCourse.name : "Personal Course Hub"}
                    </h1>
                    <p className="text-lg text-muted-foreground mt-2 max-w-xl font-medium">
                      {selectedCourse
                        ? selectedCourse.description || "Everything you need for this course, organized and accessible."
                        : "Transform your study materials into a digital library. Simple, powerful, and built for your success."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {selectedCourse && (
                    <Button
                      variant="ghost"
                      onClick={() => setSelectedCourse(null)}
                      className="h-14 px-6 rounded-2xl hover:bg-muted/50 transition-all font-bold text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeft className="mr-2 h-5 w-5" />
                      Back to Hub
                    </Button>
                  )}
                  <Button
                    onClick={() => {
                      if (selectedCourse) setShowContentModal(true)
                      else setShowCourseModal(true)
                    }}
                    className="h-14 px-8 bg-primary text-white font-black text-sm rounded-2xl shadow-lg shadow-primary/30 hover:scale-105 hover:shadow-primary/40 active:scale-95 transition-all"
                  >
                    <Plus className="mr-2 h-6 w-6" />
                    {selectedCourse ? "Add Materials" : "Create New Course"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid Section */}
          {!selectedCourse ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading ? (
                <div className="col-span-full py-32 flex flex-col items-center">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Layers className="h-8 w-8 text-primary/40" />
                    </div>
                  </div>
                  <p className="mt-6 text-sm font-black uppercase tracking-[0.3em] opacity-40">Syncing your library...</p>
                </div>
              ) : courses.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full py-32 text-center"
                >
                  <div className="h-24 w-24 bg-muted/20 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 text-muted-foreground/30 border-2 border-dashed border-border">
                    <Plus className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-black mb-2">No Courses Found</h3>
                  <p className="text-muted-foreground font-medium max-w-sm mx-auto">Click the button above to start your academic organization journey.</p>
                </motion.div>
              ) : courses.map((course, idx) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Card
                    className="group relative h-full border-2 border-transparent hover:border-primary/20 transition-all duration-500 rounded-[3rem] overflow-hidden bg-card/40 backdrop-blur-sm hover:shadow-2xl cursor-pointer"
                    onClick={() => openCourse(course)}
                  >
                    {/* Background Glow */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="p-8 space-y-6">
                      <div className="flex items-start justify-between">
                        <div className="p-4 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-lg shadow-primary/5 group-hover:shadow-primary/20">
                          <BookOpen className="h-6 w-6" />
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted/50 transition-colors">
                              <MoreVertical className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl border-2 p-2 min-w-[160px] shadow-2xl backdrop-blur-xl">
                            <DropdownMenuItem
                              className="rounded-xl p-3 focus:bg-primary/10 focus:text-primary transition-colors cursor-pointer font-bold"
                              onClick={() => {
                                setEditingCourse(course)
                                setCourseName(course.name)
                                setCourseDesc(course.description)
                                setShowCourseModal(true)
                              }}
                            >
                              <Edit className="mr-3 h-4 w-4" /> Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="rounded-xl p-3 focus:bg-destructive/10 focus:text-destructive text-destructive/80 transition-colors cursor-pointer font-bold mt-1"
                              onClick={() => handleDeleteCourse(course.id)}
                            >
                              <Trash2 className="mr-3 h-4 w-4" /> Remove Course
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-2xl font-black leading-tight tracking-tight group-hover:text-primary transition-colors duration-300">
                          {course.name}
                        </h3>
                        <p className="text-sm text-muted-foreground font-medium line-clamp-3 leading-relaxed min-h-[60px]">
                          {course.description || "Organize your study resources, notes, and documents in this space."}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 pt-4 border-t border-border/40">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider opacity-40">
                          <Calendar className="h-4 w-4" />
                          {new Date(course.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="ml-auto flex items-center gap-2 px-4 py-2 bg-muted/30 rounded-xl text-primary font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                          View Details <ChevronRight className="h-3 w-3" />
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            // Course Content View
            <div className="space-y-10">
              {isContentLoading ? (
                <div className="py-32 flex flex-col items-center">
                  <div className="h-20 w-20 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                  <p className="mt-6 text-sm font-black uppercase tracking-[0.3em] opacity-40">Accessing library...</p>
                </div>
              ) : courseContent.length === 0 ? (
                <div className="py-32 text-center rounded-[3rem] border-2 border-dashed border-border bg-muted/10">
                  <div className="h-24 w-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                    <Upload className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-black mb-2">Library is Empty</h3>
                  <p className="text-muted-foreground font-medium max-w-sm mx-auto mb-8">Ready to add your first note or document to this course?</p>
                  <Button
                    onClick={() => setShowContentModal(true)}
                    className="h-14 px-8 bg-primary/10 text-primary hover:bg-primary hover:text-white font-black rounded-2xl transition-all"
                  >
                    Upload Materials
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courseContent.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="group h-full border-2 border-transparent hover:border-primary/20 rounded-[2.5rem] overflow-hidden bg-card/60 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col">
                        <div className="p-6 border-b border-border/40 bg-muted/5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl ${item.type === 'note' ? 'bg-amber-500/10 text-amber-500' :
                                item.type === 'image' ? 'bg-blue-500/10 text-blue-500' :
                                  item.type === 'pdf' ? 'bg-red-500/10 text-red-500' :
                                    'bg-indigo-500/10 text-indigo-500'
                              }`}>
                              {item.type === 'note' && <StickyNote className="h-5 w-5" />}
                              {item.type === 'image' && <ImageIcon className="h-5 w-5" />}
                              {item.type === 'pdf' && <FileIcon className="h-5 w-5" />}
                              {item.type === 'word' && <FileText className="h-5 w-5" />}
                            </div>
                            <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-2">
                              {item.type}
                            </Badge>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-muted/50">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl border-2 p-2 shadow-xl backdrop-blur-xl">
                              <DropdownMenuItem
                                className="rounded-xl p-3 font-bold"
                                onClick={() => {
                                  setEditingContent(item)
                                  setContentTitle(item.title)
                                  setContentBody(item.content)
                                  setContentType(item.type)
                                  setShowContentModal(true)
                                }}
                              >
                                <Edit className="mr-3 h-4 w-4" /> Edit Content
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="rounded-xl p-3 font-bold text-destructive"
                                onClick={() => handleDeleteContent(item.id)}
                              >
                                <Trash2 className="mr-3 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <CardContent className="p-8 flex-1 flex flex-col">
                          <h4 className="text-xl font-black mb-4 leading-tight group-hover:text-primary transition-colors">{item.title}</h4>

                          {item.type === 'note' ? (
                            <div className="relative">
                              <p className="text-sm text-muted-foreground font-medium line-clamp-6 leading-relaxed">
                                {item.content}
                              </p>
                              {item.content.length > 200 && (
                                <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-card/60 to-transparent pointer-events-none" />
                              )}
                            </div>
                          ) : (
                            <div className="mt-auto aspect-[16/10] rounded-2xl bg-muted/40 border-2 border-dashed border-primary/20 flex flex-col items-center justify-center gap-3 group/file overflow-hidden relative">
                              {item.type === 'image' ? (
                                <img src={item.file_url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover/file:scale-110" />
                              ) : (
                                <div className="flex flex-col items-center gap-4 text-primary/40 group-hover/file:text-primary transition-colors duration-500">
                                  <div className="p-4 rounded-2xl bg-primary/5">
                                    <FileUp className="h-10 w-10" />
                                  </div>
                                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">View Document</span>
                                </div>
                              )}

                              <div className="absolute inset-0 bg-primary/90 opacity-0 group-hover/file:opacity-100 transition-all duration-300 flex items-center justify-center gap-3 backdrop-blur-sm transform translate-y-4 group-hover/file:translate-y-0">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="font-black rounded-xl h-11 px-5 shadow-xl hover:scale-105 active:scale-95 transition-all"
                                  onClick={() => window.open(item.file_url, '_blank')}
                                >
                                  <ExternalLink className="mr-2 h-4 w-4" /> Open
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="font-black rounded-xl h-11 px-5 shadow-xl hover:scale-105 active:scale-95 transition-all"
                                  asChild
                                >
                                  <a href={item.file_url} download>
                                    <Download className="mr-2 h-4 w-4" /> Save
                                  </a>
                                </Button>
                              </div>
                            </div>
                          )}

                          <div className="mt-6 flex items-center justify-between text-[10px] font-black uppercase tracking-widest opacity-30">
                            <span className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(item.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Modern Course Modal */}
      <Dialog open={showCourseModal} onOpenChange={(val) => { setShowCourseModal(val); if (!val) setEditingCourse(null); }}>
        <DialogContent className="sm:max-w-[550px] rounded-[3rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90 max-h-[95vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-10 pb-6 space-y-4">
            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <Plus className="h-8 w-8" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight">{editingCourse ? "Update Course" : "New Course Hub"}</DialogTitle>
            <DialogDescription className="text-base font-medium">Create a dedicated workspace for your course materials and notes.</DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 px-10">
            <div className="space-y-8 py-2">
              <div className="space-y-3">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Course Title</Label>
                <Input
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="e.g. Advanced Calculus"
                  className="h-16 rounded-2xl border-2 px-6 font-bold text-lg focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>
              <div className="space-y-3 pb-8">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Description</Label>
                <Textarea
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="What is this course about? (Optional)"
                  className="rounded-2xl border-2 p-6 min-h-[140px] font-medium text-base focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                />
              </div>
            </div>
          </ScrollArea>

          <div className="p-10 pt-0 bg-card/50 border-t border-border/40 backdrop-blur-xl">
            <Button
              onClick={handleSaveCourse}
              disabled={isSaving}
              className="w-full h-16 rounded-2xl bg-primary text-white font-black text-lg uppercase tracking-widest shadow-xl shadow-primary/30 hover:shadow-primary/40 active:scale-[0.98] transition-all mt-8"
            >
              {isSaving ? <Loader2 className="animate-spin h-6 w-6" /> : (editingCourse ? "Save Changes" : "Create Workspace")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modern Content Modal */}
      <Dialog open={showContentModal} onOpenChange={(val) => { setShowContentModal(val); if (!val) resetContentForm(); }}>
        <DialogContent className="sm:max-w-[600px] rounded-[3rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90 max-h-[85vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-8 pb-4 space-y-2 shrink-0">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
                <Upload className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black tracking-tight">{editingContent ? "Update Material" : "Add Materials"}</DialogTitle>
                <DialogDescription className="font-medium text-sm">Upload files or write notes to your course library.</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-8 min-h-0 custom-scrollbar">
            <div className="space-y-6 py-2">
              <div className="space-y-3">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Select Type</Label>
                <Tabs value={contentType} onValueChange={(v: any) => setContentType(v)} className="w-full">
                  <TabsList className="w-full grid grid-cols-4 h-14 bg-muted/40 p-1.5 rounded-[1.2rem] border-2">
                    <TabsTrigger value="note" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg text-xs font-black uppercase transition-all">Note</TabsTrigger>
                    <TabsTrigger value="image" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg text-xs font-black uppercase transition-all">Image</TabsTrigger>
                    <TabsTrigger value="pdf" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg text-xs font-black uppercase transition-all">PDF</TabsTrigger>
                    <TabsTrigger value="word" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg text-xs font-black uppercase transition-all">Word</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Title</Label>
                <Input
                  value={contentTitle}
                  onChange={(e) => setContentTitle(e.target.value)}
                  placeholder="e.g. Chapter 4 Summary"
                  className="h-14 rounded-2xl border-2 px-6 font-bold text-base focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>

              {contentType === 'note' ? (
                <div className="space-y-2 pb-4">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Your Content</Label>
                  <Textarea
                    value={contentBody}
                    onChange={(e) => setContentBody(e.target.value)}
                    placeholder="Capture your thoughts, summaries, or key points here..."
                    className="rounded-2xl border-2 p-5 min-h-[150px] font-medium text-sm focus:ring-4 focus:ring-primary/10 transition-all resize-none leading-relaxed"
                  />
                </div>
              ) : (
                <div className="space-y-2 pb-4">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Drop File</Label>
                  <div
                    onClick={() => document.getElementById('content-file-upload')?.click()}
                    className="group relative border-4 border-dashed border-primary/10 rounded-[2.5rem] p-10 flex flex-col items-center justify-center gap-4 hover:bg-primary/5 hover:border-primary/30 transition-all cursor-pointer overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <input
                      id="content-file-upload"
                      type="file"
                      className="hidden"
                      accept={contentType === 'image' ? 'image/*' : contentType === 'pdf' ? '.pdf' : '.docx,.doc'}
                      onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])}
                    />
                    <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-xl shadow-primary/5">
                      <Upload className="h-8 w-8" />
                    </div>
                    <div className="text-center relative z-10 max-w-full px-4">
                      <p className="font-black text-base mb-1 truncate">
                        {selectedFile ? selectedFile.name : `Choose ${contentType.toUpperCase()} File`}
                      </p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-60">
                        {selectedFile ? 'Ready to upload' : 'Max size 10MB • Drag & drop'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 pt-4 bg-card/50 border-t border-border/40 backdrop-blur-xl shrink-0">
            <Button
              onClick={handleSaveContent}
              disabled={isSaving}
              className="w-full h-14 rounded-2xl bg-primary text-white font-black text-base uppercase tracking-[0.1em] shadow-xl shadow-primary/30 hover:shadow-primary/40 active:scale-[0.98] transition-all"
            >
              {isSaving ? <Loader2 className="animate-spin h-6 w-6" /> : (editingContent ? "Save Changes" : "Add to Library")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-[400px] rounded-[2.5rem] border-2 border-red-500/15 shadow-3xl bg-card">
          <DialogHeader className="items-center text-center">
            <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight">Confirm Deletion</DialogTitle>
            <DialogDescription className="font-medium text-muted-foreground pt-2">
              {deleteTarget?.type === 'course' 
                ? "Are you sure you want to delete this entire course? This action will permanently remove all associated materials and notes."
                : "Are you sure you want to delete this material? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button
              type="button"
              variant="ghost"
              disabled={isDeleting}
              onClick={() => setShowDeleteConfirm(false)}
              className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs border-2"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1 rounded-xl h-12 bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-red-500/20"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {isDeleting ? "Deleting..." : "Delete Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
