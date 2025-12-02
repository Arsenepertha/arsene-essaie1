import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookOpen,
  Clock,
  Volume2,
  Menu,
  X,
  CheckCircle,
  Share2,
  Printer,
  BookmarkCheck,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon
} from 'lucide-react'
import toast from 'react-hot-toast'

// Composant Button local
interface ButtonProps {
  children: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  onClick
}) => {
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50',
    outline: 'border border-blue-600 text-blue-600 hover:bg-blue-50',
    ghost: 'text-gray-700 hover:bg-gray-100',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5',
    lg: 'px-6 py-3 text-lg',
    icon: 'p-2'
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium rounded-lg transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {!loading && children}
    </button>
  )
}

// Composant LoadingSpinner local
const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  }

  return (
    <div className="flex items-center justify-center">
      <div className={`animate-spin rounded-full border-4 border-solid border-blue-600 border-t-transparent ${sizeClasses[size]}`} />
    </div>
  )
}

// Fonction utilitaire cn (merge de classes CSS)
const cn = (...classes: (string | boolean | undefined)[]) => {
  return classes.filter(Boolean).join(' ')
}

type ReadingMode = 'scroll' | 'paginated'
type FontFamily = 'sans' | 'serif' | 'mono'
type Theme = 'light' | 'sepia' | 'dark'

const ReaderPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()

  const [book, setBook] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentChapter, setCurrentChapter] = useState(0)
  const [showSidebar, setShowSidebar] = useState(true)
  const [readingMode, setReadingMode] = useState<ReadingMode>('paginated')
  const [fontFamily, setFontFamily] = useState<FontFamily>('sans')
  const [fontSize, setFontSize] = useState(18)
  const [lineHeight, setLineHeight] = useState(1.6)
  const [theme, setTheme] = useState<Theme>('light')
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set())
  const [highlights, setHighlights] = useState<Array<{ chapter: number; text: string }>>([])
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [showNotes, setShowNotes] = useState(false)

  // Fonctions API simulées (à remplacer par vos vraies fonctions)
  const getBook = async (id: string) => {
    // Simulation de chargement de livre
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id,
            title: 'Exemple de Livre',
            chapters: [
              {
                id: '1',
                title: 'Introduction',
                duration: 15,
                objectives: ['Comprendre les bases', 'Apprendre les concepts clés'],
                keywords: ['science', 'apprentissage', 'éducation'],
                content: '<h2>Introduction</h2><p>Ceci est un exemple de contenu de chapitre.</p>'
              },
              {
                id: '2',
                title: 'Chapitre 2',
                duration: 20,
                objectives: ['Approfondir les connaissances'],
                keywords: ['étude', 'révision'],
                content: '<h2>Chapitre 2</h2><p>Contenu du deuxième chapitre.</p>'
              }
            ]
          }
        })
      }, 1000)
    })
  }

  const updateBookProgress = async (userId: string, bookId: string, progress: any) => {
    console.log('Saving progress:', { userId, bookId, progress })
    // À remplacer par votre logique d'API
  }

  useEffect(() => {
    loadBook()
  }, [bookId])

  const loadBook = async () => {
    if (!bookId) return

    setLoading(true)
    try {
      const result: any = await getBook(bookId)
      if (result.success && result.data) {
        setBook(result.data)
      } else {
        toast.error('Livre non trouvé')
        navigate('/library')
      }
    } catch (error) {
      toast.error('Erreur de chargement')
      navigate('/library')
    } finally {
      setLoading(false)
    }
  }

  const saveProgress = useCallback(async () => {
    if (!book) return

    try {
      await updateBookProgress('user-id', book.id, {
        currentChapter,
        lastReadAt: new Date().toISOString(),
        bookmarks: Array.from(bookmarked),
        completed: currentChapter === book.chapters.length - 1
      })
    } catch (error) {
      console.error('Error saving progress:', error)
    }
  }, [book, currentChapter, bookmarked])

  useEffect(() => {
    const autoSave = setTimeout(() => {
      saveProgress()
    }, 5000)

    return () => clearTimeout(autoSave)
  }, [saveProgress])

  const handleChapterChange = (index: number) => {
    setCurrentChapter(index)
    setShowSidebar(false)
  }

  const toggleBookmark = (chapterIndex: number) => {
    const newBookmarks = new Set(bookmarked)
    if (newBookmarks.has(chapterIndex)) {
      newBookmarks.delete(chapterIndex)
      toast.success('Marque-page retiré')
    } else {
      newBookmarks.add(chapterIndex)
      toast.success('Chapitre marqué')
    }
    setBookmarked(newBookmarks)
  }

  const addHighlight = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim()) {
      const newHighlight = {
        chapter: currentChapter,
        text: selection.toString()
      }
      setHighlights(prev => [...prev, newHighlight])
      toast.success('Surlignage ajouté')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: book?.title,
          text: `Je lis "${book?.title}" sur ARSENE ESSAIE`,
          url: window.location.href
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié dans le presse-papier')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!book) {
    return (
      <div className="text-center py-12">
        <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Livre non trouvé</h3>
        <Button className="mt-4" onClick={() => navigate('/library')}>
          Retour à la bibliothèque
        </Button>
      </div>
    )
  }

  const currentChapterData = book.chapters?.[currentChapter] || {}

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      {showSidebar && (
        <div className="w-64 md:w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Table des matières</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSidebar(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="space-y-1">
              {book.chapters?.map((chapter: any, index: number) => (
                <button
                  key={chapter.id}
                  onClick={() => handleChapterChange(index)}
                  className={cn(
                    'w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between',
                    index === currentChapter
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center text-sm',
                      index === currentChapter
                        ? 'bg-white/20'
                        : 'bg-gray-100'
                    )}>
                      {index + 1}
                    </div>
                    <span className="truncate">{chapter.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {bookmarked.has(index) && (
                      <BookmarkCheck className="h-4 w-4" />
                    )}
                    {index < currentChapter && (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Bookmarks */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="font-medium mb-3">Marque-pages</h4>
            {bookmarked.size === 0 ? (
              <p className="text-sm text-gray-500">Aucun marque-page</p>
            ) : (
              <div className="space-y-2">
                {Array.from(bookmarked).map((chapterIndex) => (
                  <button
                    key={chapterIndex}
                    onClick={() => handleChapterChange(chapterIndex)}
                    className="w-full text-left p-2 text-sm hover:bg-gray-100 rounded"
                  >
                    {book.chapters[chapterIndex].title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Highlights */}
          <div className="p-4 flex-1">
            <h4 className="font-medium mb-3">Surlignages</h4>
            {highlights.length === 0 ? (
              <p className="text-sm text-gray-500">Aucun surlignage</p>
            ) : (
              <div className="space-y-3">
                {highlights
                  .filter(h => h.chapter === currentChapter)
                  .map((highlight, index) => (
                    <div
                      key={index}
                      className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-r"
                    >
                      <p className="text-sm italic">"{highlight.text}"</p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSidebar(!showSidebar)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
                  disabled={currentChapter === 0}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>

                <span className="text-sm font-medium">
                  Chapitre {currentChapter + 1} sur {book.chapters.length}
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentChapter(Math.min(book.chapters.length - 1, currentChapter + 1))}
                  disabled={currentChapter === book.chapters.length - 1}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Reading Controls */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'px-3',
                    readingMode === 'scroll' && 'bg-white shadow-sm'
                  )}
                  onClick={() => setReadingMode('scroll')}
                >
                  Défilement
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'px-3',
                    readingMode === 'paginated' && 'bg-white shadow-sm'
                  )}
                  onClick={() => setReadingMode('paginated')}
                >
                  Pages
                </Button>
              </div>

              {/* Font Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setFontSize(Math.max(14, fontSize - 1))}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm w-12 text-center">{fontSize}px</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              >
                {theme === 'light' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>

              {/* Actions */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleBookmark(currentChapter)}
                className={bookmarked.has(currentChapter) ? 'text-blue-600' : ''}
              >
                <Bookmark className={cn(
                  'h-5 w-5',
                  bookmarked.has(currentChapter) && 'fill-blue-600'
                )} />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={addHighlight}
              >
                <span className="text-lg">📝</span>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
              >
                <Share2 className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrint}
              >
                <Printer className="h-5 w-5" />
              </Button>

              <Button
                variant="primary"
                onClick={() => navigate(`/quiz/${bookId}`)}
              >
                Passer au Quiz
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progression du livre</span>
              <span>{Math.round(((currentChapter + 1) / book.chapters.length) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${((currentChapter + 1) / book.chapters.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Reader Content */}
        <div className={cn(
          'flex-1 overflow-y-auto p-6 md:p-8',
          theme === 'dark' ? 'bg-gray-900' : 
          theme === 'sepia' ? 'bg-amber-50' : 'bg-white'
        )}>
          <div className={cn(
            'max-w-4xl mx-auto',
            readingMode === 'paginated' && 'columns-1 md:columns-2 gap-8'
          )}>
            {/* Chapter Header */}
            <div className={cn(
              'mb-8',
              readingMode === 'paginated' && 'column-span-full'
            )}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className={cn(
                    'text-3xl md:text-4xl font-bold mb-2',
                    theme === 'dark' && 'text-white'
                  )}>
                    {currentChapterData.title}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{currentChapterData.duration || 15} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      <span>Chapitre {currentChapter + 1}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {currentChapterData.objectives && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => alert(currentChapterData.objectives.join('\n'))}
                    >
                      Objectifs
                    </Button>
                  )}
                  {currentChapterData.keywords && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => alert(`Mots-clés:\n${currentChapterData.keywords.join(', ')}`)}
                    >
                      Mots-clés
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Chapter Content */}
            <div
              className={cn(
                'prose prose-lg max-w-none',
                fontFamily === 'serif' && 'font-serif',
                fontFamily === 'mono' && 'font-mono',
                theme === 'dark' && 'prose-invert',
                theme === 'sepia' && 'prose-amber'
              )}
              style={{
                fontSize: `${fontSize}px`,
                lineHeight: lineHeight
              }}
            >
              <div dangerouslySetInnerHTML={{ __html: currentChapterData.content || '' }} />
            </div>

            {/* Chapter Footer */}
            <div className={cn(
              'mt-12 pt-8 border-t',
              theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
              readingMode === 'paginated' && 'column-span-full'
            )}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className={cn(
                    'font-semibold mb-2',
                    theme === 'dark' && 'text-white'
                  )}>
                    Notes personnelles
                  </h4>
                  <textarea
                    value={notes[currentChapter] || ''}
                    onChange={(e) => setNotes(prev => ({
                      ...prev,
                      [currentChapter]: e.target.value
                    }))}
                    placeholder="Ajoutez vos notes ici..."
                    className={cn(
                      'w-full md:w-96 h-32 p-3 rounded-lg border resize-none',
                      theme === 'dark' 
                        ? 'bg-gray-800 border-gray-700 text-white' 
                        : 'border-gray-300'
                    )}
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setNotes(prev => ({ ...prev, [currentChapter]: '' }))}
                  >
                    Effacer
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      toast.success('Note sauvegardée')
                      saveProgress()
                    }}
                  >
                    Sauvegarder
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className={cn(
          'sticky bottom-0 bg-white border-t border-gray-200 p-4',
          theme === 'dark' && 'bg-gray-900 border-gray-700'
        )}>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
              disabled={currentChapter === 0}
            >
              <ChevronLeft className="h-5 w-5 mr-2" />
              Chapitre précédent
            </Button>

            <div className="text-center">
              <p className={cn(
                'text-sm',
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              )}>
                {currentChapter + 1} sur {book.chapters.length} chapitres
              </p>
            </div>

            <Button
              variant="primary"
              onClick={() => {
                if (currentChapter === book.chapters.length - 1) {
                  toast.success('Livre terminé !')
                  navigate(`/quiz/${bookId}`)
                } else {
                  setCurrentChapter(currentChapter + 1)
                }
              }}
            >
              {currentChapter === book.chapters.length - 1 ? (
                <>
                  Terminer et passer au quiz
                  <ChevronRight className="h-5 w-5 ml-2" />
                </>
              ) : (
                <>
                  Chapitre suivant
                  <ChevronRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      <div className={cn(
        'fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 transform transition-transform duration-300 p-6',
        showNotes ? 'translate-x-0' : 'translate-x-full'
      )}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold">Paramètres de lecture</h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNotes(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Font Settings */}
          <div>
            <h4 className="font-medium mb-3">Police</h4>
            <div className="grid grid-cols-3 gap-2">
              {['sans', 'serif', 'mono'].map((font) => (
                <Button
                  key={font}
                  variant={fontFamily === font ? 'primary' : 'outline'}
                  onClick={() => setFontFamily(font as FontFamily)}
                >
                  {font === 'sans' && 'Sans'}
                  {font === 'serif' && 'Serif'}
                  {font === 'mono' && 'Mono'}
                </Button>
              ))}
            </div>
          </div>

          {/* Line Height */}
          <div>
            <h4 className="font-medium mb-3">Hauteur de ligne: {lineHeight.toFixed(1)}</h4>
            <input
              type="range"
              min="1.2"
              max="2.0"
              step="0.1"
              value={lineHeight}
              onChange={(e) => setLineHeight(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          {/* Theme */}
          <div>
            <h4 className="font-medium mb-3">Thème</h4>
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'sepia', 'dark'] as Theme[]).map((t) => (
                <Button
                  key={t}
                  variant={theme === t ? 'primary' : 'outline'}
                  onClick={() => setTheme(t)}
                >
                  {t === 'light' && 'Clair'}
                  {t === 'sepia' && 'Sépia'}
                  {t === 'dark' && 'Sombre'}
                </Button>
              ))}
            </div>
          </div>

          {/* Text-to-Speech */}
          <div>
            <h4 className="font-medium mb-3">Lecture audio</h4>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Volume2 className="h-4 w-4 mr-2" />
                Écouter
              </Button>
              <select className="px-3 py-1.5 border rounded-lg">
                <option>Vitesse normale</option>
                <option>0.5x</option>
                <option>0.75x</option>
                <option>1.25x</option>
                <option>1.5x</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReaderPage