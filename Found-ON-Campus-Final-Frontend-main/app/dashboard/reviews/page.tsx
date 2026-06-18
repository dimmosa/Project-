"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import {
  Star,
  StarHalf,
  Edit3,
  Trash2,
  Plus,
  Search,
  Filter,
  Trophy,
  AlertTriangle,
  Clock,
  ThumbsUp,
  MessageSquare,
  BookOpen,
  ChevronRight,
  Sparkles,
  Info,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"

// Mock Data
const MY_REVIEWS = [
  {
    id: 1,
    courseName: "Advanced Algorithms",
    courseCode: "CS-401",
    rating: 5,
    difficulty: "Hard",
    workload: "12h/week",
    pros: "In-depth content, great professor.",
    cons: "Heavy math load.",
    tips: "Focus on dynamic programming early.",
    date: "2 months ago",
  },
  {
    id: 2,
    courseName: "Database Systems",
    courseCode: "IS-202",
    rating: 4,
    difficulty: "Medium",
    workload: "8h/week",
    pros: "Practical labs, clear structure.",
    cons: "Exams are very tricky.",
    tips: "Review SQL normalization weekly.",
    date: "4 months ago",
  },
]

const COMMUNITY_REVIEWS = [
  {
    id: 101,
    student: "Alex Rivera",
    course: "Machine Learning",
    rating: 5,
    difficulty: "Very Hard",
    workload: "15h/week",
    comment: "The best course if you want to understand the math behind neural networks.",
    likes: 24,
  },
  {
    id: 102,
    student: "Sarah Chen",
    course: "UI/UX Design",
    rating: 4,
    difficulty: "Easy",
    workload: "5h/week",
    comment: "Very creative and fun. The projects are portfolio-ready.",
    likes: 18,
  },
  {
    id: 103,
    student: "Marcus Bell",
    course: "Cloud Computing",
    rating: 3,
    difficulty: "Medium",
    workload: "10h/week",
    comment: "Good intro, but some of the AWS labs felt outdated.",
    likes: 7,
  },
]

export default function ReviewsPage() {
  const [reviews, setReviews] = useState(MY_REVIEWS)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    course: "",
    rating: 0,
    difficulty: "Medium",
    workload: 10,
    pros: "",
    cons: "",
    tips: "",
  })

  const handleSubmit = () => {
    if (!formData.course || formData.rating === 0) {
      toast.error("Please select a course and provide a rating.")
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    setTimeout(() => {
      const newReview = {
        id: Date.now(),
        courseName: formData.course,
        courseCode: "CS-NEW", // Placeholder
        rating: formData.rating,
        difficulty: formData.difficulty,
        workload: `${formData.workload}h/week`,
        pros: formData.pros,
        cons: formData.cons,
        tips: formData.tips,
        date: "Just now",
      }

      setReviews([newReview, ...reviews])
      setIsSubmitting(false)
      setShowSubmitModal(false)
      setFormData({ course: "", rating: 0, difficulty: "Medium", workload: 10, pros: "", cons: "", tips: "" })

      toast.success("Review submitted and published!", {
        description: "Your review is now visible to the community."
      })
    }, 1500)
  }

  const deleteReview = (id: number) => {
    setReviews(reviews.filter(r => r.id !== id))
    toast.info("Review deleted.")
  }

  const RatingStars = ({ rating, interactive = false, onRate = (num: number) => { } }: { rating: number, interactive?: boolean, onRate?: (num: number) => void }) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${star <= rating ? "text-yellow-400 fill-yellow-400" : "text-muted border-none"} ${interactive ? "cursor-pointer hover:scale-125 transition-transform" : ""}`}
            onClick={() => interactive && onRate(star)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="p-2 lg:p-4 space-y-8 mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        {/* Superior Header */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/15 p-10 border-2 border-primary/20 shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-[100px] -mr-40 -mt-40 animate-pulse" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl">
                <Trophy className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                  Reviews & Feedback
                </h1>
                <p className="text-lg text-muted-foreground mt-2">
                  Share your academic journey and help the community flourish.
                </p>
              </div>
            </div>

            <Dialog open={showSubmitModal} onOpenChange={setShowSubmitModal}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 bg-primary text-white font-black text-sm rounded-2xl shadow-xl hover:scale-105 transition-all">
                  <Plus className="mr-2 h-5 w-5" />
                  Write a Review
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] rounded-[2.5rem] border-2 shadow-2xl overflow-hidden p-0">
                <div className="bg-primary/10 p-8 border-b border-primary/10">
                  <DialogTitle className="text-xl font-black">Share Your Experience</DialogTitle>
                  <DialogDescription className="text-lg">Detailed feedback helps your peers make better enrollment choices.</DialogDescription>
                </div>
                <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60">Select Course</Label>
                      <Select value={formData.course} onValueChange={(v) => setFormData({ ...formData, course: v })}>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/30">
                          <SelectValue placeholder="Which course?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Advanced Algorithms">Advanced Algorithms</SelectItem>
                          <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                          <SelectItem value="UI/UX Design">UI/UX Design</SelectItem>
                          <SelectItem value="Cloud Computing">Cloud Computing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60">Overall Rating</Label>
                      <div className="h-12 flex items-center px-4 bg-muted/30 rounded-xl">
                        <RatingStars rating={formData.rating} interactive onRate={(num) => setFormData({ ...formData, rating: num })} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60">Difficulty Level: {formData.difficulty}</Label>
                      <Select value={formData.difficulty} onValueChange={(v) => setFormData({ ...formData, difficulty: v })}>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Hard">Hard</SelectItem>
                          <SelectItem value="Very Hard">Very Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60">Weekly Workload: {formData.workload}h</Label>
                      <div className="pt-4 px-2">
                        <Slider
                          value={[formData.workload]}
                          onValueChange={(v) => setFormData({ ...formData, workload: v[0] })}
                          min={2}
                          max={20}
                          step={1}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-6">
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60 flex items-center gap-2">
                        <ThumbsUp className="h-4 w-4 text-emerald-500" />
                        What went well (Pros)
                      </Label>
                      <Textarea
                        placeholder="e.g. Professor Mitchell's lectures are incredibly clear..."
                        className="rounded-xl min-h-[80px]"
                        value={formData.pros}
                        onChange={(e) => setFormData({ ...formData, pros: e.target.value })}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-rose-500" />
                        The Challenges (Cons)
                      </Label>
                      <Textarea
                        placeholder="e.g. The final project requirement is quite vague..."
                        className="rounded-xl min-h-[80px]"
                        value={formData.cons}
                        onChange={(e) => setFormData({ ...formData, cons: e.target.value })}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="font-black text-sm uppercase tracking-widest opacity-60 flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        Study Tips for Peers
                      </Label>
                      <Textarea
                        placeholder="How did you succeed? Preferred resources?"
                        className="rounded-xl min-h-[80px]"
                        value={formData.tips}
                        onChange={(e) => setFormData({ ...formData, tips: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter className="p-8 bg-muted/30 border-t">
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full h-14 bg-primary text-white font-black text-lg rounded-2xl shadow-xl transition-all"
                  >
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
                    {isSubmitting ? "Submitting..." : "Publish Review"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left: Your Contributions */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg font-black flex items-center gap-3">
                <BookOpen className="h-6 w-6 text-primary" />
                Your Past Reviews
              </h2>
              <Badge variant="secondary" className="px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest">
                {reviews.length} Submissions
              </Badge>
            </div>

            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {reviews.map((review) => (
                  <motion.div
                    key={review.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Card className="border-2 shadow-xl hover:shadow-2xl transition-all rounded-[2rem] overflow-hidden group">
                      <CardHeader className="bg-muted/30 p-8 border-b">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                              <Star className="h-8 w-8 text-primary" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-xl font-black">{review.courseName}</h3>
                                <Badge variant="outline" className="text-xs uppercase font-black opacity-60">
                                  {review.courseCode}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 mt-1">
                                <RatingStars rating={review.rating} />
                                <span className="text-xs text-muted-foreground font-bold">{review.date}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary">
                              <Edit3 className="h-5 w-5" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteReview(review.id)} className="h-10 w-10 rounded-xl hover:bg-rose-500/10 hover:text-rose-500">
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Stats Column */}
                        <div className="space-y-6 md:border-r md:pr-8">
                          <div className="space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Difficulty</p>
                            <div className="flex items-center gap-2">
                              <Progress value={review.difficulty === 'Very Hard' ? 100 : review.difficulty === 'Hard' ? 75 : 50} className="h-2 flex-1" />
                              <span className="text-sm font-black">{review.difficulty}</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Actual Workload</p>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-secondary" />
                              <span className="text-sm font-black">{review.workload}</span>
                            </div>
                          </div>
                        </div>

                        {/* Feedback Column */}
                        <div className="md:col-span-2 space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <h4 className="flex items-center gap-2 text-sm font-black text-emerald-600">
                                <ThumbsUp className="h-4 w-4" />
                                PROS
                              </h4>
                              <p className="text-sm text-muted-foreground italic leading-relaxed">"{review.pros}"</p>
                            </div>
                            <div className="space-y-2">
                              <h4 className="flex items-center gap-2 text-sm font-black text-rose-600">
                                <AlertTriangle className="h-4 w-4" />
                                CONS
                              </h4>
                              <p className="text-sm text-muted-foreground italic leading-relaxed">"{review.cons}"</p>
                            </div>
                          </div>
                          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                            <h4 className="flex items-center gap-2 text-sm font-black text-primary mb-1">
                              <Sparkles className="h-4 w-4" />
                              TOP STUDY TIP
                            </h4>
                            <p className="text-sm font-medium">{review.tips}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Community Insights */}
          <div className="lg:col-span-4 space-y-8">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg font-black flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-secondary" />
                Community Insights
              </h2>
            </div>

            <Card className="border-2 shadow-xl bg-card/40 backdrop-blur-sm rounded-[2.5rem] overflow-hidden">
              <div className="p-6 border-b bg-muted/20">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search course feedback..." className="pl-10 h-10 border-none bg-background/50 rounded-xl" />
                </div>
              </div>
              <CardContent className="p-6 space-y-4">
                {COMMUNITY_REVIEWS.map((cr) => (
                  <div key={cr.id} className="p-5 rounded-2xl border-2 border-transparent hover:border-border transition-all hover:bg-muted/30 cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[10px] font-bold text-white uppercase">
                          {cr.student.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <p className="text-xs font-black tracking-tight">{cr.student}</p>
                          <p className="text-[10px] opacity-40 uppercase font-black">{cr.course}</p>
                        </div>
                      </div>
                      <RatingStars rating={cr.rating} />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 italic mb-4">
                      "{cr.comment}"
                    </p>
                    <div className="flex items-center justify-between border-t pt-4">
                      <div className="flex items-center gap-4">
                        <Badge className="bg-muted text-foreground border-none text-[10px] font-black uppercase">
                          {cr.difficulty}
                        </Badge>
                        <span className="flex items-center gap-1 text-[10px] font-black opacity-30">
                          <Clock className="h-3 w-3" />
                          {cr.workload}
                        </span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-8 rounded-lg hover:text-primary gap-2">
                        <ThumbsUp className="h-3 w-3" />
                        <span className="text-xs font-black">{cr.likes}</span>
                      </Button>
                    </div>
                  </div>
                ))}

                <Button variant="outline" className="w-full h-12 rounded-xl border-2 font-black uppercase tracking-widest text-[10px] hover:bg-secondary/10 hover:text-secondary group transition-all">
                  View More Insights
                  <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 shadow-xl bg-gradient-to-br from-primary/10 to-secondary/10 p-8 rounded-[2.5rem] text-center space-y-6">
              <div className="h-16 w-16 bg-white rounded-3xl shadow-2xl flex items-center justify-center mx-auto rotate-6 group-hover:rotate-0 transition-transform">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h4 className="text-lg font-black">Contributor Bonus!</h4>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  Submit a detailed review for 5 different courses to unlock the **Elite Researcher** badge on your public profile.
                </p>
              </div>
              <div className="relative pt-2">
                <Progress value={40} className="h-2" />
                <p className="text-[10px] font-black uppercase opacity-60 mt-2">2/5 Courses Reviewed</p>
              </div>
            </Card>
          </div>
        </div>

        {/* Global Disclaimer */}
        <div className="flex items-center flex-col md:flex-row justify-center gap-4 text-center pb-10 mt-10 opacity-40">
          <Info className="h-5 w-5" />
          <p className="text-xs font-bold max-w-2xl">
            Found On Campus review system is partially moderated by departmental advisors to ensure a constructive learning environment. Your identifiers may be hidden based on your privacy settings.
          </p>
        </div>

      </motion.div>
    </div>
  )
}
