"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  Brain,
  Plus,
  MoreVertical,
  ChevronRight,
  Loader2,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  FileText,
  Trophy,
  AlertCircle,
  Play,
  Eye,
  Check,
  X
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

interface Course {
  id: number
  name: string
}

interface Content {
  id: number
  title: string
  type: string
}

interface Question {
  id: number
  question: string
  type: "mcq" | "short"
  options: string[]
  correct_answer: string
  student_answer?: string
  is_correct?: boolean
  marks: number
}

interface Quiz {
  id: number
  title: string
  course_name: string
  course_id: number
  num_questions: number
  question_types: string
  status: "pending" | "completed"
  score: number
  total_marks: number
  created_at: string
  questions?: Question[]
}

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")
  const [courseContent, setCourseContent] = useState<Content[]>([])
  const [selectedContentIds, setSelectedContentIds] = useState<number[]>([])

  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [isAttempting, setIsAttempting] = useState(false)
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({})

  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Form State
  const [quizTitle, setQuizTitle] = useState("")
  const [numQuestions, setNumQuestions] = useState("5")
  const [questionType, setQuestionType] = useState("mcq")

  useEffect(() => {
    fetchQuizzes()
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourseId) {
      fetchCourseContent(parseInt(selectedCourseId))
    } else {
      setCourseContent([])
      setSelectedContentIds([])
    }
  }, [selectedCourseId])

  const fetchQuizzes = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setQuizzes(data)
    } catch (err) {
      toast.error("Failed to load quizzes")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setCourses(data)
    } catch (err) { }
  }

  const fetchCourseContent = async (courseId: number) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student-course/${courseId}/content`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) setCourseContent(data)
    } catch (err) { }
  }

  const handleCreateQuiz = async () => {
    if (!quizTitle || !selectedCourseId || selectedContentIds.length === 0) {
      return toast.error("Please fill all required fields and select at least one content item.")
    }

    setIsCreating(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/generate`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: quizTitle,
          courseId: parseInt(selectedCourseId),
          contentIds: selectedContentIds,
          numQuestions: parseInt(numQuestions),
          questionTypes: questionType
        })
      })

      const data = await response.json()
      if (response.ok) {
        toast.success("AI Quiz generated successfully!")
        setQuizzes([data, ...quizzes])
        setShowCreateModal(false)
        resetForm()
      } else {
        toast.error(data.message || "Failed to generate quiz")
      }
    } catch (err) {
      toast.error("Connection error")
    } finally {
      setIsCreating(false)
    }
  }

  const resetForm = () => {
    setQuizTitle("")
    setSelectedCourseId("")
    setSelectedContentIds([])
    setNumQuestions("5")
    setQuestionType("mcq")
  }

  const openQuiz = async (quiz: Quiz) => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${quiz.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const data = await response.json()
      if (response.ok) {
        setSelectedQuiz(data)
        if (data.status === 'pending') {
          setIsAttempting(true)
          setUserAnswers({})
        } else {
          setIsAttempting(false)
        }
      }
    } catch (err) {
      toast.error("Failed to load quiz details")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!selectedQuiz) return

    const unanswered = selectedQuiz.questions?.filter(q => !userAnswers[q.id])
    if (unanswered && unanswered.length > 0) {
      if (!confirm(`You have ${unanswered.length} unanswered questions. Submit anyway?`)) return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const answers = Object.entries(userAnswers).map(([qId, ans]) => ({
        questionId: parseInt(qId),
        student_answer: ans
      }))

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quizzes/${selectedQuiz.id}/submit`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answers })
      })

      const data = await response.json()
      if (response.ok) {
        toast.success("Quiz submitted! View your score now.")
        setSelectedQuiz(data)
        setIsAttempting(false)
        fetchQuizzes() // Refresh list
      }
    } catch (err) {
      toast.error("Submission failed")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleContentSelection = (id: number) => {
    setSelectedContentIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  return (
    <div className="p-4 lg:p-8 space-y-10 mx-auto">
      <AnimatePresence mode="wait">
        {!selectedQuiz ? (
          <motion.div
            key="quiz-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            {/* Header */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 rounded-[3rem] blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative overflow-hidden rounded-[2.5rem] bg-card/40 backdrop-blur-3xl border border-white/20 p-10 shadow-2xl">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-primary/5 blur-[100px] pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="p-5 rounded-3xl bg-gradient-to-br from-primary to-accent shadow-xl shadow-primary/20 text-white">
                      <Brain className="h-8 w-8" />
                    </div>
                    <div>
                      <h1 className="text-3xl lg:text-4xl font-black tracking-tighter" style={{ fontFamily: "var(--font-heading)" }}>
                        AI Smart Quizzes
                      </h1>
                      <p className="text-lg text-muted-foreground mt-2 max-w-xl font-medium">
                        Master your courses with AI-generated quizzes. Select your content, set the parameters, and challenge yourself.
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="h-16 px-10 bg-primary text-white font-black text-lg rounded-2xl shadow-lg shadow-primary/30 hover:scale-105 transition-all"
                  >
                    <Plus className="mr-3 h-7 w-7" />
                    Generate New Quiz
                  </Button>
                </div>
              </div>
            </div>

            {/* Quizzes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading && quizzes.length === 0 ? (
                <div className="col-span-full py-32 flex flex-col items-center opacity-40">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 font-black uppercase tracking-widest">Scanning your history...</p>
                </div>
              ) : quizzes.length === 0 ? (
                <div className="col-span-full py-32 text-center opacity-30">
                  <Play className="h-16 w-16 mx-auto mb-4" />
                  <p className="text-xl font-black">No quizzes found. Generate your first one!</p>
                </div>
              ) : quizzes.map((quiz, idx) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="group relative border-2 hover:border-primary/30 transition-all duration-500 rounded-[2.5rem] overflow-hidden bg-card/40 backdrop-blur-sm cursor-pointer" onClick={() => openQuiz(quiz)}>
                    <div className="p-8 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className={`p-3 rounded-2xl ${quiz.status === 'completed' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
                          {quiz.status === 'completed' ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
                        </div>
                        <Badge variant="outline" className={`font-black uppercase tracking-widest px-3 py-1 rounded-full ${quiz.status === 'completed' ? 'text-secondary border-secondary/20' : 'text-primary border-primary/20'}`}>
                          {quiz.status}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-2xl font-black group-hover:text-primary transition-colors line-clamp-1">{quiz.title}</h3>
                        <p className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                          <FileText className="h-4 w-4" /> {quiz.course_name}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-muted/30 border border-border/50">
                          <p className="text-[10px] font-black uppercase opacity-40 tracking-widest mb-1">Questions</p>
                          <p className="text-lg font-black">{quiz.num_questions}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-muted/30 border border-border/50">
                          <p className="text-[10px] font-black uppercase opacity-40 tracking-widest mb-1">Type</p>
                          <p className="text-lg font-black capitalize">{quiz.question_types}</p>
                        </div>
                      </div>

                      {quiz.status === 'completed' && (
                        <div className="p-4 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Trophy className="h-5 w-5 text-secondary" />
                            <div>
                              <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">Your Score</p>
                              <p className="text-xl font-black text-secondary">{quiz.score} / {quiz.total_marks}</p>
                            </div>
                          </div>
                          <div className="h-10 w-10 rounded-full border-2 border-secondary/20 flex items-center justify-center font-black text-xs">
                            {Math.round((quiz.score / quiz.total_marks) * 100)}%
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-6 bg-muted/20 flex items-center justify-between border-t border-border/50 group-hover:bg-primary/5 transition-colors">
                      <span className="text-[10px] font-black uppercase opacity-40 tracking-widest flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        {new Date(quiz.created_at).toLocaleDateString()}
                      </span>
                      <Button variant="ghost" size="sm" className="font-black text-[10px] uppercase tracking-widest">
                        {quiz.status === 'completed' ? 'View Results' : 'Start Now'} <ChevronRight className="ml-2 h-3 w-3" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quiz-attempt"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="mx-auto space-y-10"
          >
            {/* Quiz Header - Sticky */}
            <div className="sticky top-0 z-20 pb-4 pt-2 -mt-2 bg-gradient-to-b from-background via-background to-transparent">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-card/40 backdrop-blur-3xl border-2 border-white/20 shadow-2xl">
                <div className="flex items-center gap-5">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedQuiz(null)} className="h-12 w-12 rounded-2xl">
                    <ArrowLeft className="h-6 w-6" />
                  </Button>
                  <div>
                    <h2 className="text-3xl font-black tracking-tight">{selectedQuiz.title}</h2>
                    <p className="text-muted-foreground font-bold flex items-center gap-2">
                      <FileText className="h-4 w-4" /> {selectedQuiz.course_name}
                    </p>
                  </div>
                </div>

                {!isAttempting && (
                  <div className="flex items-center gap-4 bg-secondary/10 p-4 rounded-2xl border border-secondary/20">
                    <Trophy className="h-6 w-6 text-secondary" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-secondary/60">Final Result</p>
                      <p className="text-2xl font-black text-secondary">{selectedQuiz.score} / {selectedQuiz.total_marks}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-8 pb-20">
              {selectedQuiz.questions?.map((q, idx) => (
                <Card key={q.id} className={`rounded-[2.5rem] border-2 transition-all duration-500 overflow-hidden ${!isAttempting ? (q.is_correct ? 'border-secondary/30' : 'border-destructive/30') : 'border-white/10'
                  }`}>
                  <div className="p-8 space-y-8">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border-2">
                        Question {idx + 1}
                      </Badge>
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/40 font-black text-[10px] uppercase tracking-widest">
                        <HelpCircle className="h-3.5 w-3.5" />
                        {q.type} • {q.marks} Mark
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold leading-tight">{q.question}</h3>

                    {q.type === 'mcq' ? (
                      <RadioGroup
                        disabled={!isAttempting}
                        value={isAttempting ? (userAnswers[q.id] || "") : q.student_answer}
                        onValueChange={(val) => setUserAnswers(prev => ({ ...prev, [q.id]: val }))}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        {q.options.map((opt, oIdx) => {
                          const isCorrectOpt = !isAttempting && opt === q.correct_answer;
                          const isSelectedWrong = !isAttempting && opt === q.student_answer && opt !== q.correct_answer;

                          return (
                            <div key={oIdx} className={`relative group`}>
                              <RadioGroupItem value={opt} id={`q-${q.id}-o-${oIdx}`} className="sr-only" />
                              <Label
                                htmlFor={`q-${q.id}-o-${oIdx}`}
                                className={`flex items-center gap-4 p-6 rounded-[1.5rem] border-2 cursor-pointer transition-all duration-300 font-bold text-lg ${isAttempting
                                  ? (userAnswers[q.id] === opt ? 'border-primary bg-primary/5 shadow-xl scale-[1.02]' : 'border-border/50 hover:border-primary/30')
                                  : isCorrectOpt ? 'border-secondary bg-secondary/5 text-secondary scale-[1.02]'
                                    : isSelectedWrong ? 'border-destructive bg-destructive/5 text-destructive'
                                      : 'border-border/30 opacity-50'
                                  }`}
                              >
                                <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${isAttempting
                                  ? (userAnswers[q.id] === opt ? 'border-primary bg-primary' : 'border-border')
                                  : isCorrectOpt ? 'border-secondary bg-secondary'
                                    : isSelectedWrong ? 'border-destructive bg-destructive'
                                      : 'border-border'
                                  }`}>
                                  {!isAttempting && (isCorrectOpt ? <Check className="h-3 w-3 text-white" /> : isSelectedWrong ? <X className="h-3 w-3 text-white" /> : null)}
                                </div>
                                {opt}
                              </Label>
                            </div>
                          )
                        })}
                      </RadioGroup>
                    ) : (
                      <div className="space-y-4">
                        <Label className="text-xs font-black uppercase tracking-widest opacity-40 ml-1">Your Answer</Label>
                        {isAttempting ? (
                          <Textarea
                            placeholder="Type your answer here..."
                            className="rounded-[1.5rem] border-2 p-6 min-h-[120px] font-medium text-lg focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                            value={userAnswers[q.id] || ""}
                            onChange={(e) => setUserAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                          />
                        ) : (
                          <div className={`p-6 rounded-[1.5rem] border-2 font-bold text-lg ${q.is_correct ? 'bg-secondary/5 border-secondary/30 text-secondary' : 'bg-destructive/5 border-destructive/30 text-destructive'}`}>
                            {q.student_answer || "(No answer provided)"}
                          </div>
                        )}

                        {!isAttempting && (
                          <div className="mt-6 p-6 rounded-[1.5rem] bg-muted/40 border-2 border-dashed border-border/50">
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-3">Model Answer</p>
                            <p className="font-bold text-lg">{q.correct_answer}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))}

              {isAttempting && (
                <div className="flex justify-center pt-10">
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={isLoading}
                    className="h-20 px-20 bg-primary text-white font-black text-2xl rounded-[2.5rem] shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest"
                  >
                    {isLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : "Submit Final Attempt"}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generate Quiz Modal */}
      <Dialog open={showCreateModal} onOpenChange={(val) => { setShowCreateModal(val); if (!val) resetForm(); }}>
        <DialogContent className="w-[95vw] sm:max-w-[700px] rounded-[2rem] sm:rounded-[3.5rem] border-2 border-white/20 shadow-3xl backdrop-blur-3xl bg-card/90 max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-6 sm:p-10 pb-4 sm:pb-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-primary/10 text-primary">
                <Brain className="h-6 w-6 sm:h-8 sm:8" />
              </div>
              <div>
                <DialogTitle className="text-xl sm:text-3xl font-black tracking-tight">AI Quiz Generator</DialogTitle>
                <DialogDescription className="text-xs sm:text-base font-medium">Configure your personalized quiz parameters.</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 min-h-0 px-6 sm:px-10">
            <div className="space-y-8 py-2">
              {/* Title */}
              <div className="space-y-3">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Quiz Title</Label>
                <Input
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g. Midterm Prep - Chapter 4"
                  className="h-16 rounded-2xl border-2 px-6 font-bold text-lg focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>

              {/* Course Selection */}
              <div className="space-y-3">
                <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Select Course</Label>
                <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                  <SelectTrigger className="h-16 rounded-2xl border-2 px-6 font-bold text-lg">
                    <SelectValue placeholder="Which course is this for?" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2">
                    {courses.map(course => (
                      <SelectItem key={course.id} value={course.id.toString()} className="rounded-xl font-bold p-3">
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Content Selection */}
              {selectedCourseId && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Select Study Materials</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[10px] font-black uppercase tracking-widest"
                      onClick={() => setSelectedContentIds(courseContent.map(c => c.id))}
                    >
                      Select All
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                    {courseContent.map(content => (
                      <div
                        key={content.id}
                        onClick={() => toggleContentSelection(content.id)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedContentIds.includes(content.id) ? 'border-primary bg-primary/5 shadow-md' : 'border-border/50 hover:border-primary/20'
                          }`}
                      >
                        <Checkbox checked={selectedContentIds.includes(content.id)} className="rounded-md" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{content.title}</p>
                          <p className="text-[10px] uppercase font-black opacity-30">{content.type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Num Questions */}
                <div className="space-y-3">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Total Questions</Label>
                  <Select value={numQuestions} onValueChange={setNumQuestions}>
                    <SelectTrigger className="h-16 rounded-2xl border-2 px-6 font-bold text-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-2">
                      <SelectItem value="5" className="font-bold">5 Questions</SelectItem>
                      <SelectItem value="10" className="font-bold">10 Questions</SelectItem>
                      <SelectItem value="15" className="font-bold">15 Questions</SelectItem>
                      <SelectItem value="20" className="font-bold">20 Questions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Question Types */}
                <div className="space-y-3">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] opacity-40 ml-1">Question Style</Label>
                  <div className="flex items-center h-16 rounded-2xl border-2 px-6 font-bold text-lg bg-muted/20 opacity-70 cursor-not-allowed">
                    MCQs Only
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="p-6 sm:p-10 bg-card/50 border-t border-border/40 backdrop-blur-xl">
            <Button
              onClick={handleCreateQuiz}
              disabled={isCreating}
              className="w-full h-16 sm:h-20 rounded-[1.5rem] sm:rounded-[2.5rem] bg-primary text-white font-black text-lg sm:text-xl uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 hover:shadow-primary/40 active:scale-[0.98] transition-all"
            >
              {isCreating ? <Loader2 className="h-8 w-8 animate-spin" /> : "Initiate AI Generation"}
            </Button>
          </div>

        </DialogContent>
      </Dialog>
    </div>
  )
}
