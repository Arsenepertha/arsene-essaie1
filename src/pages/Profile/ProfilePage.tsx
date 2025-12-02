import React from 'react'
import { User, Mail, Calendar, Award, Target, BookOpen } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'

const ProfilePage: React.FC = () => {
  const { user } = useAuth()

  if (!user) {
    return <div>Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="heading-1 text-gray-900">Mon Profil</h1>

      {/* Profile Header */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-32 h-32 bg-gradient-primary rounded-full flex items-center justify-center">
              <User className="h-16 w-16 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{user.displayName}</h2>
              <div className="flex items-center gap-4 text-gray-600 mb-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Membre depuis {new Date(user.createdAt || Date.now()).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="px-4 py-2 bg-primary/10 text-primary rounded-full">
                  <span className="font-bold">Niveau {user.stats?.level || 1}</span>
                </div>
                <div className="px-4 py-2 bg-accent/10 text-accent rounded-full">
                  <span className="font-bold">{user.stats?.totalPoints || 0} points</span>
                </div>
                <div className="px-4 py-2 bg-success/10 text-success rounded-full">
                  <span className="font-bold">{user.stats?.completedBooks || 0} livres terminés</span>
                </div>
              </div>
            </div>
            <Button variant="outline">Modifier le profil</Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{user.stats?.averageScore || 0}%</div>
                <div className="text-gray-600">Score moyen</div>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
            <ProgressBar value={user.stats?.averageScore || 0} className="mt-4" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{user.stats?.totalQuizzes || 0}</div>
                <div className="text-gray-600">Quiz complétés</div>
              </div>
              <Award className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{user.stats?.streak || 0}</div>
                <div className="text-gray-600">Série active</div>
              </div>
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-primary">{user.stats?.completedBooks || 0}</div>
                <div className="text-gray-600">Livres terminés</div>
              </div>
              <Award className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader
          title="Activité récente"
          description="Vos dernières activités"
        />
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-500 text-center py-8">
              Aucune activité récente
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilePage