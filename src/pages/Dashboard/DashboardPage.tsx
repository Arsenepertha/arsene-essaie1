import React, { useEffect, useState } from 'react'
import { 
  BookOpen, 
  TrendingUp, 
  Target, 
  Award, 
  BarChart3, 
  Calendar,
  Star,
  ChevronRight,
  Zap,
  Bookmark,
  Trophy,
  Users
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ProgressBar from '@/components/ui/ProgressBar'
import BookCard from '@/components/library/BookCard'
import { getUserStats } from '@/api/users'
import { getAllBooks } from '@/api/books'

// Composant StatsCard local
interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  progress: number;
  trend: string;
  color: 'primary' | 'success' | 'accent' | 'warning';
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  progress, 
  trend, 
  color 
}) => {
  const colorClasses = {
    primary: 'text-primary bg-primary/10 border-primary/20',
    success: 'text-success bg-success/10 border-success/20',
    accent: 'text-accent bg-accent/10 border-accent/20',
    warning: 'text-warning bg-warning/10 border-warning/20'
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{trend}</p>
          </div>
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={progress} size="sm" />
        </div>
      </CardContent>
    </Card>
  )
}

// Composant ActivityFeed local simplifié
interface ActivityItem {
  id: string;
  action: string;
  bookTitle?: string;
  points?: number;
  timestamp: string;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Aucune activité récente</p>
      </div>
    )
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffHours < 24) {
      return `Il y a ${diffHours}h`
    }
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short' 
    })
  }

  return (
    <div className="space-y-4">
      {activities.slice(0, 5).map((activity) => (
        <div 
          key={activity.id}
          className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <div className="w-2 h-2 mt-2 rounded-full bg-primary" />
          <div className="flex-1">
            <p className="font-medium">
              {activity.action}
              {activity.bookTitle && (
                <span className="text-primary"> "{activity.bookTitle}"</span>
              )}
            </p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-sm text-gray-600">
                {formatTime(activity.timestamp)}
              </p>
              {activity.points && (
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-accent" />
                  <span className="text-sm font-bold text-accent">
                    +{activity.points}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

interface DashboardStats {
  totalBooks: number
  completedBooks: number
  totalPoints: number
  level: number
  averageScore: number
  totalReadingTime: number
  currentStreak: number
  rank?: number
}

const DashboardPage: React.FC = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalBooks: 0,
    completedBooks: 0,
    totalPoints: 0,
    level: 1,
    averageScore: 0,
    totalReadingTime: 0,
    currentStreak: 0,
    rank: undefined
  })
  const [books, setBooks] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([])

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const loadDashboardData = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      // Load user stats
      const statsResult = await getUserStats(user.uid)
      if (statsResult.success && statsResult.data) {
        setStats(statsResult.data)
      }

      // Load books
      const booksResult = await getAllBooks()
      if (booksResult.success && booksResult.data) {
        setBooks(booksResult.data.slice(0, 3))
      }

      // Simuler des activités récentes (à remplacer par votre API)
      // const activityResult = await getRecentActivity() // Si la fonction existe
      setRecentActivity([
        {
          id: '1',
          action: 'A terminé un quiz sur',
          bookTitle: 'Les Fondamentaux du Web',
          points: 100,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2h ago
        },
        {
          id: '2',
          action: 'A lu un chapitre de',
          bookTitle: 'JavaScript Avancé',
          points: 50,
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() // 5h ago
        },
        {
          id: '3',
          action: 'A débloqué un nouveau niveau',
          points: 200,
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1j ago
        }
      ])
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const readingProgress = stats.totalBooks > 0 
    ? (stats.completedBooks / stats.totalBooks) * 100 
    : 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="heading-1 text-gray-900">
            Bonjour, <span className="gradient-text">{user?.displayName || 'Étudiant'}</span> 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Voici un aperçu de votre progression
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-primary text-white rounded-full">
            <Trophy className="h-4 w-4" />
            <span className="font-bold">Niveau {stats.level}</span>
          </div>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            {new Date().toLocaleDateString('fr-FR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Livres complétés"
          value={`${stats.completedBooks}/${stats.totalBooks}`}
          icon={BookOpen}
          progress={readingProgress}
          trend="+2 ce mois"
          color="primary"
        />
        
        <StatsCard
          title="Score moyen"
          value={`${stats.averageScore}%`}
          icon={TrendingUp}
          progress={stats.averageScore}
          trend="+5% cette semaine"
          color="success"
        />
        
        <StatsCard
          title="Points totaux"
          value={stats.totalPoints.toString()}
          icon={Award}
          progress={(stats.totalPoints % 1000) / 10}
          trend="+250 cette semaine"
          color="accent"
        />
        
        <StatsCard
          title="Série active"
          value={`${stats.currentStreak} jours`}
          icon={Zap}
          progress={(stats.currentStreak % 30) * 3.33}
          trend="Record: 30 jours"
          color="warning"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Progress */}
        <div className="lg:col-span-2 space-y-6">
          {/* Reading Progress */}
          <Card>
            <CardHeader
              title="Votre progression"
              description="Continuez votre apprentissage"
              action={
                <Button variant="ghost" size="sm">
                  Voir tout <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              }
            />
            <CardContent>
              <div className="space-y-4">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{book.title}</h4>
                        <p className="text-sm text-gray-600">{book.theme}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <ProgressBar
                        value={75}
                        size="sm"
                        showLabel
                        className="w-32"
                      />
                      <Button variant="ghost" size="sm">
                        Continuer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader
              title="Activité récente"
              description="Vos dernières actions"
            />
            <CardContent>
              <ActivityFeed activities={recentActivity} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Goals */}
          <Card>
            <CardHeader
              title="Objectifs du jour"
              description="Terminez pour gagner des points"
            />
            <CardContent>
              <div className="space-y-4">
                {[
                  { title: 'Lire 1 chapitre', points: 50, completed: true },
                  { title: 'Compléter un quiz', points: 100, completed: false },
                  { title: 'Atteindre 90% de score', points: 150, completed: false },
                  { title: 'Lire pendant 30min', points: 75, completed: true }
                ].map((goal, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${goal.completed ? 'bg-success' : 'bg-gray-300'}`} />
                      <span className="font-medium">{goal.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-accent" />
                      <span className="font-bold text-accent">+{goal.points}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard Preview */}
          <Card>
            <CardHeader
              title="Classement"
              description="Top 3 cette semaine"
              action={
                <Button variant="ghost" size="sm">
                  <Users className="h-4 w-4" />
                </Button>
              }
            />
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'Marie K.', points: 2450, rank: 1 },
                  { name: 'Pierre L.', points: 1980, rank: 2 },
                  { name: 'Sophie M.', points: 1750, rank: 3 }
                ].map((player) => (
                  <div
                    key={player.rank}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        player.rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                        player.rank === 2 ? 'bg-gray-100 text-gray-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        <span className="font-bold">#{player.rank}</span>
                      </div>
                      <div>
                        <div className="font-medium">{player.name}</div>
                        <div className="text-sm text-gray-600">{player.points} points</div>
                      </div>
                    </div>
                    <Award className="h-5 w-5 text-accent" />
                  </div>
                ))}
              </div>
              {stats.rank && (
                <div className="mt-4 p-3 bg-primary/5 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Votre position</div>
                      <div className="text-sm text-gray-600">#{stats.rank} sur 1,234</div>
                    </div>
                    <Button variant="outline" size="sm">
                      Voir plus
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader
              title="Actions rapides"
              description="Accédez rapidement"
            />
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="flex-col h-auto py-4">
                  <BookOpen className="h-5 w-5 mb-2" />
                  <span>Bibliothèque</span>
                </Button>
                <Button variant="outline" className="flex-col h-auto py-4">
                  <Target className="h-5 w-5 mb-2" />
                  <span>Quiz</span>
                </Button>
                <Button variant="outline" className="flex-col h-auto py-4">
                  <BarChart3 className="h-5 w-5 mb-2" />
                  <span>Scores</span>
                </Button>
                <Button variant="outline" className="flex-col h-auto py-4">
                  <Bookmark className="h-5 w-5 mb-2" />
                  <span>Marque-pages</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recommended Books */}
      <Card>
        <CardHeader
          title="Recommandé pour vous"
          description="Basé sur votre progression"
          action={
            <Button variant="ghost" size="sm">
              Explorer la bibliothèque
            </Button>
          }
        />
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                showProgress
                showActions
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Motivation */}
      <div className="bg-gradient-primary rounded-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">
              ✨ Citation du jour
            </h3>
            <p className="text-white/80">
              "La connaissance s'acquiert par l'expérience, tout le reste n'est que de l'information."
              <span className="block mt-2 text-sm">— Albert Einstein</span>
            </p>
          </div>
          <Button variant="secondary" size="lg">
            <Zap className="h-5 w-5 mr-2" />
            Commencer à apprendre
          </Button>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage