import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Grid, 
  List, 
  BookOpen, 
  Clock, 
  Star,
  Bookmark,
  TrendingUp,
  Target
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import BookCard from '@/components/library/BookCard'
import { getAllBooks, getBookProgress } from '@/api/books'
import { cn } from '@/utils/cn'

type ViewMode = 'grid' | 'list'
type SortOption = 'newest' | 'popular' | 'difficulty' | 'progress'
type FilterOption = 'all' | 'completed' | 'in-progress' | 'not-started'

const difficultyOrder: Record<string, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3
}

const LibraryPage: React.FC = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [books, setBooks] = useState<any[]>([])
  const [filteredBooks, setFilteredBooks] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [filterBy, setFilterBy] = useState<FilterOption>('all')
  const [selectedTheme, setSelectedTheme] = useState<string>('all')

  useEffect(() => {
    loadBooks()
  }, [user])

  useEffect(() => {
    filterAndSortBooks()
  }, [books, searchQuery, sortBy, filterBy, selectedTheme])

  const loadBooks = async () => {
    setLoading(true)
    try {
      const result = await getAllBooks()
      if (result.success && result.data) {
        const booksWithProgress = await Promise.all(
          result.data.map(async (book: any) => {
            if (user) {
              const progressResult = await getBookProgress(user.uid, book.id)
              if (progressResult.success) {
                return { ...book, progress: progressResult.data }
              }
            }
            return { ...book, progress: null }
          })
        )
        setBooks(booksWithProgress)
      }
    } catch (error) {
      console.error('Error loading books:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortBooks = () => {
    let filtered = [...books]

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.theme.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Theme filter
    if (selectedTheme !== 'all') {
      filtered = filtered.filter(book => book.theme === selectedTheme)
    }

    // Progress filter
    if (filterBy !== 'all') {
      filtered = filtered.filter(book => {
        const progress = book.progress
        if (filterBy === 'completed') return progress?.completed
        if (filterBy === 'in-progress') return progress && !progress.completed
        if (filterBy === 'not-started') return !progress
        return true
      })
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'popular':
          return (b.popularity || 0) - (a.popularity || 0)
        case 'difficulty':
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]
        case 'progress':
          const progressA = a.progress?.readPercent || 0
          const progressB = b.progress?.readPercent || 0
          return progressB - progressA
        default:
          return 0
      }
    })

    setFilteredBooks(filtered)
  }

  const themes = Array.from(new Set(books.map(book => book.theme)))

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="heading-1 text-gray-900">
            Bibliothèque
          </h1>
          <p className="text-gray-600 mt-2">
            {books.length} livres disponibles • {filteredBooks.length} résultats
          </p>
        </div>
        <Button>
          <BookOpen className="h-5 w-5 mr-2" />
          Nouveautés
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Rechercher un livre, un thème, un auteur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'px-3',
                    viewMode === 'grid' && 'bg-white shadow-sm'
                  )}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'px-3',
                    viewMode === 'list' && 'bg-white shadow-sm'
                  )}
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              {/* Sort Options */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="newest">Plus récents</option>
                <option value="popular">Plus populaires</option>
                <option value="difficulty">Difficulté</option>
                <option value="progress">Progression</option>
              </select>

              {/* Progress Filter */}
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Tous les livres</option>
                <option value="completed">Terminés</option>
                <option value="in-progress">En cours</option>
                <option value="not-started">Non commencés</option>
              </select>

              {/* Theme Filter */}
              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Tous les thèmes</option>
                {themes.map((theme) => (
                  <option key={theme} value={theme}>
                    {theme}
                  </option>
                ))}
              </select>

              {/* Reset Filters */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('')
                  setSortBy('newest')
                  setFilterBy('all')
                  setSelectedTheme('all')
                }}
              >
                Réinitialiser
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Books Grid/List */}
      {filteredBooks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Aucun livre trouvé</h3>
            <p className="text-gray-600 mb-6">
              Aucun livre ne correspond à vos critères de recherche
            </p>
            <Button onClick={() => {
              setSearchQuery('')
              setFilterBy('all')
              setSelectedTheme('all')
            }}>
              Voir tous les livres
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className={cn(
          'gap-6',
          viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'space-y-4'
        )}>
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              viewMode={viewMode}
              showProgress
              showActions
              showDetails
            />
          ))}
        </div>
      )}

      {/* Categories Section */}
      <Card>
        <CardHeader
          title="Parcourir par catégorie"
          description="Découvrez nos thèmes principaux"
        />
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { theme: 'Anatomie', count: 2, color: 'bg-blue-100', icon: '🧠' },
              { theme: 'Botanique', count: 3, color: 'bg-green-100', icon: '🌿' },
              { theme: 'Nutrition', count: 2, color: 'bg-yellow-100', icon: '🍎' },
              { theme: 'Zoologie', count: 1, color: 'bg-purple-100', icon: '🦁' },
            ].map((category) => (
              <Button
                key={category.theme}
                variant="ghost"
                className={cn(
                  'h-auto py-6 flex-col gap-3 hover:scale-105 transition-transform',
                  category.color
                )}
                onClick={() => setSelectedTheme(category.theme)}
              >
                <span className="text-2xl">{category.icon}</span>
                <div>
                  <div className="font-semibold">{category.theme}</div>
                  <div className="text-sm text-gray-600">{category.count} livres</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Featured Books */}
      <Card>
        <CardHeader
          title="Livres en vedette"
          description="Les plus populaires cette semaine"
          action={
            <Button variant="ghost" size="sm">
              <TrendingUp className="h-4 w-4 mr-2" />
              Voir les tendances
            </Button>
          }
        />
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {books
              .filter(book => book.featured)
              .slice(0, 3)
              .map((book) => (
                <Card key={book.id} hover className="overflow-hidden">
                  <div className="relative">
                    <div className="h-48 bg-gradient-to-r from-primary to-secondary" />
                    <div className="absolute top-4 right-4">
                      <div className="flex items-center gap-1 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full">
                        <Star className="h-4 w-4 text-accent fill-accent" />
                        <span className="text-sm font-bold">4.8</span>
                      </div>
                    </div>
                  </div>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{book.title}</h3>
                        <p className="text-sm text-gray-600">{book.theme}</p>
                      </div>
                      <span className="badge-primary">{book.difficulty}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {book.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{book.estimatedTime} min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        <span>{book.chapters?.length || 0} chapitres</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button fullWidth>
                        Commencer
                      </Button>
                      <Button variant="outline" size="icon">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Reading Challenge */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">
              🏆 Défi de lecture
            </h3>
            <p className="text-white/80 mb-4">
              Lisez 5 livres ce mois-ci et gagnez un badge spécial !
            </p>
            <div className="flex items-center gap-4">
              <div className="flex-1 bg-white/20 rounded-full h-2">
                <div 
                  className="bg-accent rounded-full h-full" 
                  style={{ width: '60%' }}
                />
              </div>
              <span className="font-bold">3/5 livres</span>
            </div>
          </div>
          <Button variant="secondary" size="lg">
            <Target className="h-5 w-5 mr-2" />
            Voir le défi
          </Button>
        </div>
      </div>
    </div>
  )
}

export default LibraryPage