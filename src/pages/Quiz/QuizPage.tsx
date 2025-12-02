import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Clock,
  CheckCircle,
  XCircle,
  HelpCircle,
  BarChart3,
  Award,
  SkipForward,
  Flag,
  BookOpen,
  RotateCcw,
  Share2,
  Target,
  Timer
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ProgressBar from '@/components/ui/ProgressBar'
import { getQuiz, saveQuizResult } from '@/api/quizzes'
import { getBook } from '@/api/books'
import { cn } from '@/utils/cn'
import toast from 'react-hot-toast'
import Confetti from 'react-confetti'

interface Question {
  id: string
  text: string
  type: 'multiple-choice' | 'true-false' | 'short-answer'
  options: Array<{ id: string; text: string }>
  correctOptionId: string
  explanation?: string
  points: number
  difficulty: 'easy' | 'medium' | 'hard'
}

interface Answer {
  questionId: string
  selectedOptionId: string
  isCorrect: boolean
  timeSpent: number
}

const QuizPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [quiz, setQuiz] = useState<any>(null)
  const [book, setBook] = useState<any>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [showResults, setShowResults] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set())
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now())

  useEffect(() => {
    loadQuiz()
  }, [bookId])

  useEffect(() => {
    if (quiz?.timeLimit && !showResults && !quizCompleted) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            handleTimeUp()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [quiz, showResults, quizCompleted])

  useEffect(() => {
    setQuestionStartTime(Date.now())
  }, [currentQuestion])

  const loadQuiz = async () => {
    if (!bookId) return

    setLoading(true)
    try {
      const [quizResult, bookResult] = await Promise.all([
        getQuiz(bookId),
        getBook(bookId)
      ])

      if (quizResult.success && quizResult.data) {
        setQuiz(quizResult.data)
        setTimeRemaining((quizResult.data as any).timeLimit || 1800) // 30 minutes default
      }

      if (bookResult.success && bookResult.data) {
        setBook(bookResult.data)
      }
    } catch (error) {
      toast.error('Erreur de chargement du quiz')
      navigate('/library')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (optionId: string) => {
    if (showResults || quizCompleted) return
    setSelectedOption(optionId)
  }

  const handleNextQuestion = () => {
    if (!selectedOption || !quiz?.questions[currentQuestion]) return

    const questionTime = Math.floor((Date.now() - questionStartTime) / 1000)
    const isCorrect = selectedOption === quiz.questions[currentQuestion].correctOptionId

    const answer: Answer = {
      questionId: quiz.questions[currentQuestion].id,
      selectedOptionId: selectedOption,
      isCorrect,
      timeSpent: questionTime
    }

    setAnswers(prev => [...prev, answer])

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
      setSelectedOption(null)
    } else {
      completeQuiz([...answers, answer])
    }
  }

  const handleSkipQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
      setSelectedOption(null)
    }
  }

  const handleFlagQuestion = () => {
    const newFlagged = new Set(flaggedQuestions)
    if (newFlagged.has(currentQuestion)) {
      newFlagged.delete(currentQuestion)
      toast('Question non signalée')
    } else {
      newFlagged.add(currentQuestion)
      toast('Question signalée pour révision')
    }
    setFlaggedQuestions(newFlagged)
  }

  const handleTimeUp = () => {
    toast.error('Temps écoulé !')
    completeQuiz(answers)
  }

  const completeQuiz = async (finalAnswers: Answer[]) => {
    if (!user || !quiz) return

    const correctAnswers = finalAnswers.filter(a => a.isCorrect).length
    const totalQuestions = quiz.questions.length
    const score = Math.round((correctAnswers / totalQuestions) * 100)
    const totalTime = finalAnswers.reduce((sum, a) => sum + a.timeSpent, 0)

    const result = {
      userId: user.uid,
      quizId: quiz.id,
      bookId: bookId!,
      score,
      maxScore: 100,
      correctAnswers,
      totalQuestions,
      timeSpent: totalTime,
      answers: finalAnswers,
      passed: score >= quiz.passingScore,
      completedAt: new Date().toISOString()
    }

    try {
      const saveResult = await saveQuizResult(user.uid, quiz.id, result)
      if (saveResult.success) {
        setQuizCompleted(true)
        toast.success('Quiz terminé !')

        if (result.passed) {
          toast.success(`Félicitations ! Vous avez réussi avec ${score}%`)
        } else {
          toast.error(`Vous avez obtenu ${score}%. La note de passage est ${quiz.passingScore}%`)
        }
      }
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde des résultats')
    }
  }

  const calculateScore = () => {
    if (!quiz) return { score: 0, correct: 0, total: 0 }
    const correct = answers.filter(a => a.isCorrect).length
    const score = Math.round((correct / quiz.questions.length) * 100)
    return { score, correct, total: quiz.questions.length }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!quiz || !book) {
    return (
      <div className="text-center py-12">
        <HelpCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Quiz non disponible</h3>
        <Button className="mt-4" onClick={() => navigate('/library')}>
          Retour à la bibliothèque
        </Button>
      </div>
    )
  }

  const currentQuestionData = quiz.questions[currentQuestion]
  const { score, correct, total } = calculateScore()
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {quizCompleted && score >= quiz.passingScore && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/reader/${bookId}`)}
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Retour au livre
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
                <p className="text-sm text-gray-600">{book.title}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Timer */}
              {!quizCompleted && !showResults && (
                <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-full">
                  <Timer className="h-5 w-5" />
                  <span className="font-mono font-bold">{formatTime(timeRemaining)}</span>
                </div>
              )}

              {/* Progress */}
              <div className="hidden md:block w-48">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Question {currentQuestion + 1}/{total}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <ProgressBar value={progress} size="sm" />
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowResults(!showResults)}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                {showResults ? 'Retour au quiz' : 'Résultats'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {showResults ? (
          /* Results View */
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader
                title="Résultats du quiz"
                description="Analyse de vos performances"
              />
              <CardContent className="space-y-8">
                {/* Score Summary */}
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-primary mb-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white">{score}%</div>
                      <div className="text-white/80 text-sm">Score final</div>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    {score >= quiz.passingScore ? (
                      <span className="text-success">Quiz réussi ! 🎉</span>
                    ) : (
                      <span className="text-danger">Quiz échoué 😔</span>
                    )}
                  </h3>
                  <p className="text-gray-600">
                    {correct} bonnes réponses sur {total} questions
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 border rounded-xl">
                    <Target className="h-8 w-8 text-primary mx-auto mb-3" />
                    <div className="text-2xl font-bold">{quiz.passingScore}%</div>
                    <div className="text-gray-600">Note de passage</div>
                  </div>
                  <div className="text-center p-6 border rounded-xl">
                    <Clock className="h-8 w-8 text-primary mx-auto mb-3" />
                    <div className="text-2xl font-bold">
                      {answers.reduce((sum, a) => sum + a.timeSpent, 0)}s
                    </div>
                    <div className="text-gray-600">Temps total</div>
                  </div>
                  <div className="text-center p-6 border rounded-xl">
                    <Award className="h-8 w-8 text-primary mx-auto mb-3" />
                    <div className="text-2xl font-bold">
                      {Math.round(correct * 10)} pts
                    </div>
                    <div className="text-gray-600">Points gagnés</div>
                  </div>
                </div>

                {/* Question Review */}
                <div>
                  <h4 className="text-lg font-semibold mb-4">Revue des questions</h4>
                  <div className="space-y-4">
                    {quiz.questions.map((question: Question, index: number) => {
                      const answer = answers[index]
                      const isCorrect = answer?.isCorrect
                      const userAnswer = answer?.selectedOptionId
                      const correctAnswer = question.correctOptionId

                      return (
                        <div
                          key={question.id}
                          className={cn(
                            'p-4 border rounded-lg',
                            isCorrect ? 'border-success/20 bg-success/5' : 'border-danger/20 bg-danger/5'
                          )}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center',
                                isCorrect ? 'bg-success text-white' : 'bg-danger text-white'
                              )}>
                                {isCorrect ? '✓' : '✗'}
                              </div>
                              <h5 className="font-medium">Question {index + 1}</h5>
                            </div>
                            <div className="flex items-center gap-2">
                              {flaggedQuestions.has(index) && (
                                <Flag className="h-4 w-4 text-warning" />
                              )}
                              <span className="text-sm text-gray-500">
                                {answer?.timeSpent || 0}s
                              </span>
                            </div>
                          </div>

                          <p className="mb-3">{question.text}</p>

                          <div className="space-y-2">
                            {question.options.map((option) => (
                              <div
                                key={option.id}
                                className={cn(
                                  'p-3 rounded-lg border',
                                  option.id === correctAnswer && 'border-success bg-success/10',
                                  option.id === userAnswer && option.id !== correctAnswer && 'border-danger bg-danger/10',
                                  option.id === userAnswer && 'font-semibold'
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  {option.id === correctAnswer && (
                                    <CheckCircle className="h-4 w-4 text-success" />
                                  )}
                                  {option.id === userAnswer && option.id !== correctAnswer && (
                                    <XCircle className="h-4 w-4 text-danger" />
                                  )}
                                  <span>{option.text}</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          {question.explanation && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                              <p className="text-sm text-gray-700">
                                <strong>Explication :</strong> {question.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button
                    variant="primary"
                    onClick={() => navigate('/dashboard')}
                  >
                    Retour au tableau de bord
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentQuestion(0)
                      setAnswers([])
                      setSelectedOption(null)
                      setShowResults(false)
                      setQuizCompleted(false)
                      setQuestionStartTime(Date.now())
                    }}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Recommencer le quiz
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/reader/${bookId}`)}
                  >
                    Revoir le livre
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href)
                      toast.success('Lien copié !')
                    }}
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Partager
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : quizCompleted ? (
          /* Completion View */
          <div className="max-w-2xl mx-auto text-center">
            <Card>
              <CardContent className="py-12">
                <div className="w-24 h-24 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Award className="h-12 w-12 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4">
                  {score >= quiz.passingScore ? 'Quiz Réussi ! 🎉' : 'Quiz Terminé'}
                </h2>
                <p className="text-gray-600 mb-8">
                  {score >= quiz.passingScore
                    ? `Félicitations ! Vous avez maîtrisé "${book.title}" avec ${score}% de bonnes réponses.`
                    : `Vous avez obtenu ${score}%. Continuez à vous exercer !`
                  }
                </p>

                <div className="grid md:grid-cols-3 gap-4 mb-8">
                  <div className="p-4 border rounded-xl">
                    <div className="text-2xl font-bold text-primary">{score}%</div>
                    <div className="text-gray-600">Score final</div>
                  </div>
                  <div className="p-4 border rounded-xl">
                    <div className="text-2xl font-bold text-primary">{correct}/{total}</div>
                    <div className="text-gray-600">Bonnes réponses</div>
                  </div>
                  <div className="p-4 border rounded-xl">
                    <div className="text-2xl font-bold text-primary">
                      {answers.reduce((sum, a) => sum + a.timeSpent, 0)}s
                    </div>
                    <div className="text-gray-600">Temps total</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                  <Button
                    variant="primary"
                    onClick={() => setShowResults(true)}
                  >
                    Voir les détails
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/scores')}
                  >
                    Voir les scores
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/library')}
                  >
                    Explorer d'autres livres
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Quiz Interface */
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Question Panel */}
              <div className="lg:col-span-2">
                <Card>
                  <CardContent className="p-8">
                    {/* Question Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <span className="font-bold text-primary">
                            {currentQuestion + 1}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">Question</div>
                          <div className="font-medium">
                            {currentQuestionData.difficulty === 'easy' && 'Facile'}
                            {currentQuestionData.difficulty === 'medium' && 'Moyenne'}
                            {currentQuestionData.difficulty === 'hard' && 'Difficile'}
                            • {currentQuestionData.points} points
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleFlagQuestion}
                          className={flaggedQuestions.has(currentQuestion) ? 'text-warning' : ''}
                        >
                          <Flag className={cn(
                            'h-5 w-5',
                            flaggedQuestions.has(currentQuestion) && 'fill-warning'
                          )} />
                        </Button>
                        {quiz.timeLimit && (
                          <div className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-lg">
                            <Clock className="h-4 w-4" />
                            <span className="font-mono">{formatTime(timeRemaining)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Question Text */}
                    <div className="mb-8">
                      <h3 className="text-xl font-semibold mb-4">
                        {currentQuestionData.text}
                      </h3>
                      {currentQuestionData.image && (
                        <div className="mb-6">
                          <img
                            src={currentQuestionData.image}
                            alt="Question"
                            className="rounded-lg max-w-full h-auto"
                          />
                        </div>
                      )}
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                      {currentQuestionData.options.map((option: any) => (
                        <button
                          key={option.id}
                          onClick={() => handleAnswerSelect(option.id)}
                          className={cn(
                            'w-full text-left p-4 rounded-xl border-2 transition-all duration-200',
                            selectedOption === option.id
                              ? 'border-primary bg-primary/5'
                              : 'border-gray-200 hover:border-primary/50 hover:bg-primary/2.5'
                          )}
                        >
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              'w-8 h-8 rounded-full border flex items-center justify-center',
                              selectedOption === option.id
                                ? 'border-primary bg-primary text-white'
                                : 'border-gray-300'
                            )}>
                              {String.fromCharCode(65 + currentQuestionData.options.indexOf(option))}
                            </div>
                            <span className="text-lg">{option.text}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-8 pt-6 border-t">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                          disabled={currentQuestion === 0}
                        >
                          Précédent
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleSkipQuestion}
                          disabled={currentQuestion === quiz.questions.length - 1}
                        >
                          <SkipForward className="h-4 w-4 mr-2" />
                          Passer
                        </Button>
                      </div>

                      <Button
                        variant="primary"
                        onClick={handleNextQuestion}
                        disabled={!selectedOption}
                      >
                        {currentQuestion === quiz.questions.length - 1
                          ? 'Terminer le quiz'
                          : 'Question suivante'
                        }
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Progress */}
                <Card>
                  <CardHeader
                    title="Progression"
                    description={`${currentQuestion + 1} sur ${total} questions`}
                  />
                  <CardContent>
                    <ProgressBar value={progress} />
                    <div className="grid grid-cols-5 gap-2 mt-4">
                      {quiz.questions.map((_: any, index: number) => (
                        <button
                          key={index}
                          onClick={() => setCurrentQuestion(index)}
                          className={cn(
                            'h-10 rounded-lg flex items-center justify-center transition-all',
                            index === currentQuestion
                              ? 'bg-primary text-white'
                              : answers[index]
                                ? answers[index].isCorrect
                                  ? 'bg-success/20 text-success'
                                  : 'bg-danger/20 text-danger'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          )}
                        >
                          {index + 1}
                          {flaggedQuestions.has(index) && (
                            <Flag className="h-3 w-3 ml-1" />
                          )}
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Current Stats */}
                <Card>
                  <CardHeader
                    title="Statistiques actuelles"
                    description="Performances en temps réel"
                  />
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Score actuel</span>
                      <span className="font-bold">{score}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bonnes réponses</span>
                      <span className="font-bold">{correct}/{currentQuestion}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temps moyen/réponse</span>
                      <span className="font-bold">
                        {answers.length > 0
                          ? Math.round(answers.reduce((sum, a) => sum + a.timeSpent, 0) / answers.length)
                          : 0
                        }s
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Questions signalées</span>
                      <span className="font-bold">{flaggedQuestions.size}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Tips */}
                <Card>
                  <CardHeader
                    title="Conseils"
                    description="Pour réussir votre quiz"
                  />
                  <CardContent className="space-y-2">
                    <div className="flex items-start gap-2 text-sm">
                      <Clock className="h-4 w-4 text-primary mt-0.5" />
                      <span>Gérez bien votre temps</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Flag className="h-4 w-4 text-primary mt-0.5" />
                      <span>Signalez les questions difficiles</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <HelpCircle className="h-4 w-4 text-primary mt-0.5" />
                      <span>Relisez les questions attentivement</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <BookOpen className="h-4 w-4 text-primary mt-0.5" />
                      <span>Revoir le livre si nécessaire</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizPage