// User Types
export interface User {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  emailVerified: boolean
  role: 'student' | 'teacher' | 'admin'
  preferences: {
    language: 'fr' | 'en'
    theme: 'light' | 'dark' | 'system'
    notifications: boolean
  }
  stats: {
    totalPoints: number
    level: number
    completedBooks: number
    totalQuizzes: number
    averageScore: number
    streak: number
    lastActivity?: Date
  }
  createdAt: Date
  updatedAt: Date
}

// Book Types
export interface Book {
  id: string
  title: string
  description: string
  author: string
  theme: string
  language: 'fr' | 'en'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedTime: number // in minutes
  chapters: Chapter[]
  coverImage?: string
  tags: string[]
  published: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Chapter {
  id: string
  title: string
  content: string
  order: number
  duration: number // in minutes
  objectives?: string[]
  keywords?: string[]
}

// Quiz Types
export interface Quiz {
  id: string
  bookId: string
  title: string
  description: string
  questions: Question[]
  timeLimit?: number // in seconds
  passingScore: number
  maxAttempts: number
  shuffleQuestions: boolean
  shuffleAnswers: boolean
  showResults: boolean
  createdAt: Date
}

export interface Question {
  id: string
  text: string
  type: 'multiple-choice' | 'true-false' | 'short-answer'
  options: Option[]
  correctOptionId: string
  explanation?: string
  points: number
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface Option {
  id: string
  text: string
}

// Progress Types
export interface BookProgress {
  userId: string
  bookId: string
  currentChapter: number
  chaptersRead: number[]
  totalReadingTime: number
  lastReadAt: Date
  completed: boolean
  completedAt?: Date
}

export interface QuizResult {
  id: string
  userId: string
  quizId: string
  bookId: string
  score: number
  maxScore: number
  correctAnswers: number
  totalQuestions: number
  timeSpent: number
  answers: UserAnswer[]
  passed: boolean
  completedAt: Date
}

export interface UserAnswer {
  questionId: string
  selectedOptionId: string
  isCorrect: boolean
  timeSpent: number
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Form Types
export interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

export interface RegisterFormData {
  displayName: string
  email: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

// Navigation Types
export interface NavItem {
  title: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
  badge?: string | number
  children?: NavItem[]
  requiresAuth?: boolean
}

// Analytics Types
export interface AnalyticsEvent {
  name: string
  params?: Record<string, any>
  timestamp: Date
}