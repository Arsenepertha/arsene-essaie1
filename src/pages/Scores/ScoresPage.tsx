import React, { useState, useEffect } from 'react'
import {
  Trophy,
  TrendingUp,
  Users,
  Target,
  Award,
  Star,
  Filter,
  Download,
  Share2,
  BarChart3,
  Crown,
  Medal,
  TrendingDown
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { getUserQuizResults, getLeaderboard } from '@/api/scores'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '@/utils/cn'

type TimeRange = 'day' | 'week' | 'month' | 'all'
type ChartType = 'line' | 'bar' | 'pie'

const ScoresPage: React.FC = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<TimeRange>('week')
  const [chartType, setChartType] = useState<ChartType>('line')
  const [userResults, setUserResults] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [userRank, setUserRank] = useState<number | null>(null)
  const [stats, setStats] = useState({
    averageScore: 0,
    totalQuizzes: 0,
    totalPoints: 0,
    streak: 0,
    bestScore: 0
  })

  useEffect(() => {
    loadScores()
  }, [user, timeRange])

  const loadScores = async () => {
    if (!user) return

    setLoading(true)
    try {
      const [results, leaderboardData] = await Promise.all([
        getUserQuizResults(user.uid),
        getLeaderboard()
      ])

      if (results.success && results.data) {
        setUserResults(results.data)
        calculateStats(results.data)
      }

      if (leaderboardData.success && leaderboardData.data) {
        setLeaderboard(leaderboardData.data.leaderboard)
        setUserRank(leaderboardData.data.userRank)
      }
    } catch (error) {
      console.error('Error loading scores:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (results: any[]) => {
    if (results.length === 0) return

    const scores = results.map(r => r.score)
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length
    const bestScore = Math.max(...scores)
    const totalPoints = results.reduce((sum, r) => sum + (r.points || 0), 0)

    setStats({
      averageScore: Math.round(averageScore),
      totalQuizzes: results.length,
      totalPoints,
      streak: results.filter(r => r.score >= 80).length,
      bestScore
    })
  }

  const prepareChartData = () => {
    const last7Results = userResults.slice(0, 7).reverse()
    return last7Results.map((result) => ({
      name: `Quiz ${result.quizTitle || 'Sans titre'}`,
      score: result.score,
      points: result.points || 0,
      date: format(new Date(result.completedAt), 'dd/MM', { locale: fr })
    }))
  }

  const exportResults = () => {
    const csv = [
      ['Date', 'Quiz', 'Score', 'Points', 'Temps'],
      ...userResults.map(r => [
        format(new Date(r.completedAt), 'dd/MM/yyyy HH:mm'),
        r.quizTitle || 'Quiz',
        `${r.score}%`,
        r.points || 0,
        `${r.timeSpent || 0}s`
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `scores_arsene_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const chartData = prepareChartData()
  const COLORS = ['#0A4D92', '#2B78E4', '#FFD54A', '#10b981', '#f59e0b']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="heading-1 text-gray-900">
            Classements & Scores
          </h1>
          <p className="text-gray-600 mt-2">
            Suivez vos performances et comparez-vous aux autres
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportResults}>
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button>
            <Share2 className="h-4 w-4 mr-2" />
            Partager
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.averageScore}%</div>
                <div className="text-gray-600">Score moyen</div>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              {stats.averageScore >= 80 ? (
                <>
                  <TrendingUp className="h-4 w-4 text-success" />
                  <span className="text-success">+5% vs semaine dernière</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-4 w-4 text-danger" />
                  <span className="text-danger">-2% vs semaine dernière</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.totalQuizzes}</div>
                <div className="text-gray-600">Quiz complétés</div>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Dont {stats.streak} réussis
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.totalPoints}</div>
                <div className="text-gray-600">Points totaux</div>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Award className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-accent" />
              <span className="text-accent">+250 cette semaine</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{stats.bestScore}%</div>
                <div className="text-gray-600">Meilleur score</div>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Record personnel
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{userRank ? `#${userRank}` : '-'}</div>
                <div className="text-gray-600">Classement</div>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Crown className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Sur {leaderboard.length} joueurs
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Leaderboard */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">Évolution des scores</h3>
                  <p className="text-sm text-gray-600">Vos 7 derniers quiz</p>
                </div>
                <div className="flex items-center gap-3">
                  {/* Time Range */}
                  <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                    {(['day', 'week', 'month', 'all'] as TimeRange[]).map((range) => (
                      <Button
                        key={range}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          'px-3',
                          timeRange === range && 'bg-white shadow-sm'
                        )}
                        onClick={() => setTimeRange(range)}
                      >
                        {range === 'day' && 'Jour'}
                        {range === 'week' && 'Semaine'}
                        {range === 'month' && 'Mois'}
                        {range === 'all' && 'Tout'}
                      </Button>
                    ))}
                  </div>

                  {/* Chart Type */}
                  <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                    {(['line', 'bar', 'pie'] as ChartType[]).map((type) => (
                      <Button
                        key={type}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          'px-3',
                          chartType === type && 'bg-white shadow-sm'
                        )}
                        onClick={() => setChartType(type)}
                      >
                        {type === 'line' && 'Ligne'}
                        {type === 'bar' && 'Barres'}
                        {type === 'pie' && 'Camembert'}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Chart */}
          <Card>
            <CardContent className="p-6 h-96">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'line' ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#0A4D92"
                      strokeWidth={3}
                      dot={{ r: 6 }}
                      activeDot={{ r: 8 }}
                      name="Score (%)"
                    />
                    <Line
                      type="monotone"
                      dataKey="points"
                      stroke="#FFD54A"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Points"
                    />
                  </LineChart>
                ) : chartType === 'bar' ? (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="score"
                      fill="#0A4D92"
                      radius={[4, 4, 0, 0]}
                      name="Score (%)"
                    />
                  </BarChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="score"
                    >
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Results */}
          <Card>
            <CardHeader
              title="Résultats récents"
              description="Vos derniers quiz"
              action={
                <Button variant="ghost" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrer
                </Button>
              }
            />
            <CardContent>
              <div className="space-y-4">
                {userResults.slice(0, 5).map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center',
                        result.score >= 80
                          ? 'bg-success/20 text-success'
                          : 'bg-danger/20 text-danger'
                      )}>
                        {result.score >= 80 ? '✓' : '✗'}
                      </div>
                      <div>
                        <div className="font-medium">{result.quizTitle || 'Quiz'}</div>
                        <div className="text-sm text-gray-600">
                          {format(new Date(result.completedAt), 'dd MMM yyyy, HH:mm', { locale: fr })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">{result.score}%</div>
                      <div className="text-sm text-gray-600">
                        {result.points || 0} points
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Leaderboard */}
        <div className="space-y-6">
          {/* Leaderboard */}
          <Card>
            <CardHeader
              title="Classement"
              description={`Top 10 ${timeRange === 'day' ? 'du jour' : timeRange === 'week' ? 'de la semaine' : timeRange === 'month' ? 'du mois' : 'global'}`}
              action={
                <Button variant="ghost" size="sm">
                  <Users className="h-4 w-4" />
                </Button>
              }
            />
            <CardContent>
              <div className="space-y-3">
                {leaderboard.slice(0, 10).map((player, index) => (
                  <div
                    key={player.userId}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-lg',
                      player.userId === user?.uid
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'hover:bg-gray-50'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center font-bold',
                        index === 0 && 'bg-yellow-100 text-yellow-800',
                        index === 1 && 'bg-gray-100 text-gray-800',
                        index === 2 && 'bg-orange-100 text-orange-800',
                        index > 2 && 'bg-blue-100 text-blue-800'
                      )}>
                        {index === 0 && <Crown className="h-4 w-4" />}
                        {index === 1 && <Medal className="h-4 w-4" />}
                        {index === 2 && <Medal className="h-4 w-4" />}
                        {index > 2 && `#${index + 1}`}
                      </div>
                      <div>
                        <div className="font-medium">
                          {player.userId === user?.uid ? 'Vous' : player.displayName}
                          {player.userId === user?.uid && ' 👤'}
                        </div>
                        <div className="text-sm text-gray-600">
                          Niveau {player.level || 1}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary">{player.points}</div>
                      <div className="text-sm text-gray-600">points</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* User Position */}
              {userRank && (
                <div className="mt-6 p-4 bg-gradient-primary/5 rounded-xl border">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Votre position</div>
                      <div className="text-sm text-gray-600">
                        #{userRank} sur {leaderboard.length} joueurs
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">#{userRank}</div>
                      {userRank <= 10 && (
                        <div className="text-sm text-accent font-medium">
                          Dans le top 10 ! 🎉
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader
              title="Succès"
              description="Badges débloqués"
            />
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: 'Premier Quiz', icon: '🥇', unlocked: true },
                  { name: 'Score Parfait', icon: '💯', unlocked: false },
                  { name: 'Série de 5', icon: '🔥', unlocked: true },
                  { name: 'Expert', icon: '🎓', unlocked: false },
                  { name: 'Vélocité', icon: '⚡', unlocked: true },
                  { name: 'Persévérant', icon: '🏆', unlocked: false },
                ].map((achievement) => (
                  <div
                    key={achievement.name}
                    className={cn(
                      'p-3 rounded-lg border text-center',
                      achievement.unlocked
                        ? 'border-success/20 bg-success/5'
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    )}
                  >
                    <div className="text-2xl mb-2">{achievement.icon}</div>
                    <div className="text-sm font-medium">{achievement.name}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Challenge */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <Trophy className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="font-bold text-lg mb-2">Défi Hebdomadaire</h3>
                <p className="text-gray-600 mb-4">
                  Terminez 3 quiz avec plus de 90% pour gagner 500 points bonus !
                </p>
                <div className="flex items-center justify-center gap-2 mb-4">
                  {[true, true, false].map((completed, index) => (
                    <div
                      key={index}
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center',
                        completed
                          ? 'bg-success text-white'
                          : 'bg-gray-200 text-gray-600'
                      )}
                    >
                      {completed ? '✓' : index + 1}
                    </div>
                  ))}
                </div>
                <Button variant="primary" fullWidth>
                  Relever le défi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Comparison Section */}
      <Card>
        <CardHeader
          title="Comparaison avec la moyenne"
          description="Vos performances vs autres utilisateurs"
        />
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Score moyen', user: stats.averageScore, average: 72 },
              { label: 'Quiz complétés', user: stats.totalQuizzes, average: 8 },
              { label: 'Temps moyen', user: 45, average: 60 },
              { label: 'Taux de réussite', user: Math.round((stats.streak / stats.totalQuizzes) * 100), average: 65 },
            ].map((stat, index) => (
              <div key={index} className="p-4 border rounded-xl">
                <div className="text-sm text-gray-600 mb-2">{stat.label}</div>
                <div className="flex items-end justify-between">
                  <div className="text-2xl font-bold">{stat.user}{stat.label.includes('Taux') ? '%' : ''}</div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Moyenne: {stat.average}{stat.label.includes('Taux') ? '%' : ''}</div>
                    <div className={cn(
                      'text-sm font-medium',
                      stat.user > stat.average ? 'text-success' : 'text-danger'
                    )}>
                      {stat.user > stat.average ? '+' : ''}{stat.user - stat.average}
                      {stat.label.includes('Taux') ? '%' : ''}
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(stat.user / 100) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ScoresPage