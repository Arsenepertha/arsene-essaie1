import React from 'react'
import { Link } from 'react-router-dom'
import { 
  BookOpen, 
  Brain, 
  Trophy, 
  Users, 
  Shield, 
  Clock,
  ArrowRight,
} from 'lucide-react'

// Composants UI locaux
const Button: React.FC<{
  children: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ElementType;
  iconPosition?: 'left' | 'right';
  onClick?: () => void;
}> = ({ 
  children, 
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  onClick
}) => {
  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-primary/90',
    secondary: 'bg-white text-gray-900 border border-gray-300 hover:bg-gray-50',
    outline: 'border border-primary text-primary hover:bg-primary/10',
    ghost: 'text-gray-700 hover:bg-gray-100',
    danger: 'bg-danger text-white hover:bg-danger/90'
  }

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5',
    lg: 'px-6 py-3 text-lg'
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
      {!loading && Icon && iconPosition === 'left' && <Icon className="h-4 w-4" />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon className="h-4 w-4" />}
    </button>
  )
}

const Card: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'elevated';
}> = ({ 
  children, 
  className, 
  hover = false, 
  padding = 'md',
  variant = 'default'
}) => {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-6',
    lg: 'p-8'
  }

  const variantClasses = {
    default: 'bg-white border border-gray-200',
    elevated: 'bg-white border border-gray-200 shadow-md'
  }

  return (
    <div 
      className={`
        rounded-lg transition-all
        ${variantClasses[variant]}
        ${paddingClasses[padding]}
        ${hover ? 'hover:shadow-lg hover:border-gray-300' : ''}
        ${className || ''}
      `}
    >
      {children}
    </div>
  )
}

const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <div className={className}>
    {children}
  </div>
)

const LanguageSelector: React.FC = () => {
  return (
    <select className="px-3 py-1.5 border border-gray-300 rounded-lg bg-white text-sm">
      <option value="fr">🇫🇷 Français</option>
      <option value="en">🇺🇸 English</option>
    </select>
  )
}

// Composants de formulaire locaux
const LoginForm: React.FC = () => {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      console.log('Tentative de connexion:', email, password)
      alert('Fonctionnalité de connexion en développement. Utilisez des données de test.')
    } catch (error) {
      console.error('Erreur de connexion:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="votre@email.com"
          required
        />
      </div>
      
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Votre mot de passe"
          required
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center">
          <input type="checkbox" className="rounded text-primary focus:ring-primary" />
          <span className="ml-2 text-sm text-gray-600">Se souvenir de moi</span>
        </label>
        <Link to="/forgot-password" className="text-sm text-primary hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>

      <Button type="submit" className="w-full" disabled={loading} loading={loading}>
        {loading ? 'Connexion en cours...' : 'Se connecter'}
      </Button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Ou continuer avec</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" type="button">
          Google
        </Button>
        <Button variant="outline" type="button">
          GitHub
        </Button>
      </div>
    </form>
  )
}

const RegisterForm: React.FC = () => {
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      alert('Les mots de passe ne correspondent pas')
      return
    }

    setLoading(true)
    try {
      console.log('Tentative d\'inscription:', name, email, password)
      alert('Fonctionnalité d\'inscription en développement. Utilisez des données de test.')
    } catch (error) {
      console.error('Erreur d\'inscription:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Nom complet
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="John Doe"
          required
        />
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="votre@email.com"
          required
        />
      </div>
      
      <div>
        <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1">
          Mot de passe
        </label>
        <input
          id="reg-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Créez un mot de passe"
          required
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-1">
          Confirmer le mot de passe
        </label>
        <input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Confirmez votre mot de passe"
          required
        />
      </div>

      <label className="flex items-start">
        <input type="checkbox" className="mt-1 rounded text-primary focus:ring-primary" required />
        <span className="ml-2 text-sm text-gray-600">
          J'accepte les{' '}
          <Link to="/terms" className="text-primary hover:underline">
            conditions d'utilisation
          </Link>{' '}
          et la{' '}
          <Link to="/privacy" className="text-primary hover:underline">
            politique de confidentialité
          </Link>
        </span>
      </label>

      <Button type="submit" className="w-full" disabled={loading} loading={loading}>
        {loading ? 'Inscription en cours...' : 'S\'inscrire gratuitement'}
      </Button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Ou s'inscrire avec</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" type="button">
          Google
        </Button>
        <Button variant="outline" type="button">
          GitHub
        </Button>
      </div>
    </form>
  )
}

const HomePage: React.FC = () => {
  const [showRegister, setShowRegister] = React.useState(false)

  const features = [
    {
      icon: BookOpen,
      title: 'Livres Interactifs',
      description: '5 livres scientifiques complets avec contenu multimédia'
    },
    {
      icon: Brain,
      title: 'Quiz Intelligents',
      description: 'Système adaptatif avec feedback détaillé'
    },
    {
      icon: Trophy,
      title: 'Gamification',
      description: 'Points, badges et classements motivants'
    },
    {
      icon: Users,
      title: 'Communauté',
      description: 'Échangez avec d\'autres apprenants'
    },
    {
      icon: Shield,
      title: 'Sécurisé',
      description: 'Données protégées et confidentialité'
    },
    {
      icon: Clock,
      title: 'Progression',
      description: 'Suivez vos performances en temps réel'
    }
  ]

  const stats = [
    { label: 'Livres disponibles', value: '5' },
    { label: 'Questions de quiz', value: '500+' },
    { label: 'Utilisateurs actifs', value: '1,000+' },
    { label: 'Taux de réussite', value: '95%' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <BookOpen className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-blue-600">ARSENE ESSAIE</h1>
                <p className="text-sm text-gray-600">Apprenons pour apprendre</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSelector />
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('https://github.com', '_blank')}
              >
                GitHub
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div>
                <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-4">
                  🚀 Plateforme éducative innovante
                </span>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  Transformez votre <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">apprentissage</span> en expérience
                </h2>
                <p className="text-lg text-gray-600">
                  ARSENE ESSAIE est une plateforme interactive dédiée aux sciences (SVT, Botanique, Nutrition). 
                  Apprenez à votre rythme avec des contenus adaptés et un suivi personnalisé.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {stats.map((stat, index) => (
                  <div key={index} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="text-2xl font-bold text-blue-600">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg" icon={ArrowRight} iconPosition="right">
                  Démarrer maintenant
                </Button>
                <Button variant="outline" size="lg">
                  Voir la démo
                </Button>
              </div>
            </div>

            {/* Auth Card */}
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl opacity-10 blur-xl"></div>
              <Card variant="elevated" className="relative">
                <CardContent className="p-8">
                  {showRegister ? (
                    <>
                      <div className="text-center mb-8">
                        <h3 className="text-2xl font-bold text-gray-900">
                          Créer un compte
                        </h3>
                        <p className="text-gray-600 mt-2">
                          Rejoignez notre communauté d'apprenants
                        </p>
                      </div>
                      <RegisterForm />
                      <div className="mt-6 text-center">
                        <span className="text-gray-600">Déjà un compte ? </span>
                        <button
                          onClick={() => setShowRegister(false)}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          Se connecter
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-center mb-8">
                        <h3 className="text-2xl font-bold text-gray-900">
                          Connectez-vous
                        </h3>
                        <p className="text-gray-600 mt-2">
                          Accédez à votre espace personnel
                        </p>
                      </div>
                      <LoginForm />
                      <div className="mt-6 text-center">
                        <span className="text-gray-600">Nouveau ici ? </span>
                        <button
                          onClick={() => setShowRegister(true)}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          S'inscrire gratuitement
                        </button>
                      </div>
                    </>
                  )}

                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <p className="text-xs text-gray-500 text-center">
                      En continuant, vous acceptez nos{' '}
                      <Link to="/terms" className="text-blue-600 hover:underline">
                        conditions d'utilisation
                      </Link>{' '}
                      et notre{' '}
                      <Link to="/privacy" className="text-blue-600 hover:underline">
                        politique de confidentialité
                      </Link>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi choisir ARSENE ESSAIE ?
            </h2>
            <p className="text-gray-600">
              Une plateforme conçue pour optimiser votre apprentissage avec des outils modernes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} hover padding="lg">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Books Preview */}
      <section className="py-12 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Découvrez nos livres
            </h2>
            <p className="text-gray-600">
              Des contenus éducatifs de qualité, conformes aux programmes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'ANATOMIE 7ème',
                theme: 'Science de la Vie et de la Terre',
                chapters: 5,
                difficulty: 'Moyen',
                color: 'bg-blue-100'
              },
              {
                title: 'BOTANIQUE 8ème',
                theme: 'Science des plantes',
                chapters: 4,
                difficulty: 'Facile',
                color: 'bg-green-100'
              },
              {
                title: 'NUTRITION',
                theme: 'Santé et alimentation',
                chapters: 6,
                difficulty: 'Avancé',
                color: 'bg-yellow-100'
              }
            ].map((book, index) => (
              <Card key={index} hover>
                <div className={`h-40 ${book.color} rounded-t-xl flex items-center justify-center`}>
                  <BookOpen className="h-12 w-12 text-gray-600 opacity-50" />
                </div>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{book.title}</h3>
                      <p className="text-sm text-gray-600">{book.theme}</p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                      {book.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{book.chapters} chapitres</span>
                    <span>📚</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-24 bg-gradient-to-br from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Prêt à transformer votre apprentissage ?
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto mb-8">
            Rejoignez des milliers d'apprenants qui ont déjà amélioré leurs connaissances avec ARSENE ESSAIE
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" variant="secondary">
              Commencer gratuitement
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
              Voir les tarifs
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <BookOpen className="text-blue-400" size={24} />
                <span className="text-xl font-bold">ARSENE ESSAIE</span>
              </div>
              <p className="text-gray-400">
                Plateforme éducative innovante pour l'apprentissage des sciences
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Navigation</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/" className="hover:text-white">Accueil</Link></li>
                <li><Link to="/library" className="hover:text-white">Bibliothèque</Link></li>
                <li><Link to="/about" className="hover:text-white">À propos</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Ressources</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link to="/docs" className="hover:text-white">Documentation</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link to="/support" className="hover:text-white">Support</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Légal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/privacy" className="hover:text-white">Confidentialité</Link></li>
                <li><Link to="/terms" className="hover:text-white">Conditions</Link></li>
                <li><Link to="/cookies" className="hover:text-white">Cookies</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} ARSENE ESSAIE. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage