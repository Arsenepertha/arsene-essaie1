import React from 'react'
import { BookOpen, Clock, Star, Bookmark } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/utils/cn'

interface BookCardProps {
  book: {
    id: string
    title: string
    description: string
    theme: string
    difficulty: 'beginner' | 'intermediate' | 'advanced'
    estimatedTime: number
    coverImage?: string
    progress?: any
  }
  viewMode?: 'grid' | 'list'
  showProgress?: boolean
  showActions?: boolean
  showDetails?: boolean
  className?: string
}

const BookCard: React.FC<BookCardProps> = ({
  book,
  viewMode = 'grid',
  showProgress = false,
  showActions = true,
  showDetails = true,
  className
}) => {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  }

  const difficultyText = {
    beginner: 'Facile',
    intermediate: 'Moyen',
    advanced: 'Avancé'
  }

  return (
    <Card className={cn('hover:shadow-md transition-all duration-200', className)}>
      <CardContent className={cn('p-6', viewMode === 'list' && 'flex gap-4')}>
        {viewMode === 'list' && (
          <div className="flex-shrink-0 w-24 h-32 bg-gradient-to-br from-primary to-secondary rounded-lg" />
        )}
        
        <div className={cn('flex-1', viewMode === 'list' && 'flex flex-col')}>
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-900">{book.title}</h3>
              <p className="text-sm text-gray-600">{book.theme}</p>
            </div>
            <span className={cn('px-2 py-1 rounded-full text-xs font-medium', difficultyColors[book.difficulty])}>
              {difficultyText[book.difficulty]}
            </span>
          </div>

          {showDetails && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {book.description}
            </p>
          )}

          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                <span>5 chapitres</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{book.estimatedTime} min</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-accent" />
              <span>4.8</span>
            </div>
          </div>

          {showProgress && book.progress && (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span>Progression</span>
                <span>{Math.round(book.progress.percentage || 0)}%</span>
              </div>
              <ProgressBar value={book.progress.percentage || 0} size="sm" />
            </div>
          )}

          {showActions && (
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1">
                {book.progress ? 'Continuer' : 'Commencer'}
              </Button>
              <Button variant="outline" size="sm">
                <Bookmark className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default BookCard