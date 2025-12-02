import React from 'react'
import { Home, ArrowLeft, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useNavigate } from 'react-router-dom'

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center p-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-6">
          <AlertTriangle className="h-10 w-10 text-yellow-600" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Page non trouvée</h2>
        <p className="text-gray-600 mb-8 max-w-md">
          La page que vous recherchez n'existe pas ou a été déplacée. 
          Vérifiez l'URL ou retournez à la page d'accueil.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Button
            variant="primary"
            onClick={() => navigate('/')}
            icon={Home}
          >
            Page d'accueil
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            icon={ArrowLeft}
          >
            Retour
          </Button>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage