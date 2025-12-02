import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { firebaseService } from '@/api/firebase'
import { getUserDocument } from '@/api/users'
import toast from 'react-hot-toast'

interface UserData {
  uid: string
  email: string | null
  displayName: string | null
  emailVerified: boolean
  role: string
  preferences: {
    language: string
    theme: string
    notifications: boolean
  }
  stats: {
    totalPoints: number
    level: number
    completedBooks: number
    totalQuizzes: number
    averageScore: number
    streak: number
  }
  createdAt?: any
  lastLogin?: any
}

interface AuthContextType {
  user: UserData | null
  loading: boolean
  isAuthenticated: boolean
  register: (email: string, password: string, displayName: string) => Promise<{ success: boolean; error?: string }>
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  updateProfile: (updates: Partial<UserData>) => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseService.auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        const userDoc = await getUserDocument(firebaseUser.uid)
        
        if (userDoc.success && userDoc.data) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            emailVerified: firebaseUser.emailVerified,
            role: userDoc.data.role || 'student',
            preferences: userDoc.data.preferences || {
              language: 'fr',
              theme: 'light',
              notifications: true
            },
            stats: userDoc.data.stats || {
              totalPoints: 0,
              level: 1,
              completedBooks: 0,
              totalQuizzes: 0,
              averageScore: 0,
              streak: 0
            },
            ...userDoc.data
          })
        }
      } else {
        // User is signed out
        setUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const register = async (email: string, password: string, displayName: string) => {
    try {
      const result = await firebaseService.register(email, password, displayName)
      
      if (result.success) {
        toast.success('Compte créé avec succès! Vérifiez votre email.')
      }
      
      return result
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'inscription')
      return { success: false, error: error.message }
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const result = await firebaseService.login(email, password)
      
      if (result.success) {
        toast.success('Connexion réussie!')
      } else if (result.error) {
        toast.error(result.error)
      }
      
      return result
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la connexion')
      return { success: false, error: error.message }
    }
  }

  const logout = async () => {
    try {
      await firebaseService.logout()
      setUser(null)
      toast.success('Déconnexion réussie')
    } catch (error: any) {
      toast.error('Erreur lors de la déconnexion')
    }
  }

  const resetPassword = async (email: string) => {
    try {
      const result = await firebaseService.resetPassword(email)
      
      if (result.success) {
        toast.success('Email de réinitialisation envoyé!')
      }
      
      return result
    } catch (error: any) {
      toast.error('Erreur lors de l\'envoi de l\'email')
      return { success: false, error: error.message }
    }
  }

  const updateProfile = async (updates: Partial<UserData>) => {
    if (!user) return

    try {
      await firebaseService.updateUserDocument(user.uid, updates)
      setUser(prev => prev ? { ...prev, ...updates } : null)
      toast.success('Profil mis à jour')
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil')
    }
  }

  const refreshUser = async () => {
    if (!user) return

    const userDoc = await getUserDocument(user.uid)
    if (userDoc.success && userDoc.data) {
      setUser(prev => prev ? { ...prev, ...userDoc.data } : null)
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    resetPassword,
    updateProfile,
    refreshUser
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}