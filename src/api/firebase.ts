import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import { 
  getAuth, 
  Auth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  sendPasswordResetEmail
} from 'firebase/auth'
import {
  getFirestore,
  Firestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  increment,
  serverTimestamp,
  DocumentData,
  QuerySnapshot,
  DocumentSnapshot
} from 'firebase/firestore'
import { 
  getStorage, 
  FirebaseStorage
} from 'firebase/storage'
import { 
  getAnalytics, 
  Analytics, 
  logEvent 
} from 'firebase/analytics'

// Configuration Firebase
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
}

// Singleton pattern pour Firebase
class FirebaseService {
  private static instance: FirebaseService
  public app: FirebaseApp
  public auth: Auth
  public db: Firestore
  public storage: FirebaseStorage
  public analytics: Analytics | null = null

  private constructor() {
    // Initialize Firebase
    const apps = getApps()
    if (!apps.length) {
      this.app = initializeApp(firebaseConfig)
      this.auth = getAuth(this.app)
      this.db = getFirestore(this.app)
      this.storage = getStorage(this.app)
      
      // Initialize Analytics only in production
      if (import.meta.env.PROD) {
        this.analytics = getAnalytics(this.app)
      }
    } else {
      this.app = apps[0]
      this.auth = getAuth(this.app)
      this.db = getFirestore(this.app)
      this.storage = getStorage(this.app)
    }
  }

  public static getInstance(): FirebaseService {
    if (!FirebaseService.instance) {
      FirebaseService.instance = new FirebaseService()
    }
    return FirebaseService.instance
  }

  // Auth methods
  async register(email: string, password: string, displayName: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      )
      
      await updateProfile(userCredential.user, { displayName })
      await sendEmailVerification(userCredential.user)

      // Create user document
      await this.createUserDocument(userCredential.user.uid, {
        email,
        displayName,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        role: 'student',
        preferences: {
          language: 'fr',
          theme: 'light',
          notifications: true
        },
        stats: {
          totalPoints: 0,
          level: 1,
          completedBooks: 0,
          totalQuizzes: 0,
          averageScore: 0,
          streak: 0
        }
      })

      this.logEvent('sign_up', { method: 'email' })
      return { success: true, user: userCredential.user }
    } catch (error: any) {
      this.handleFirebaseError(error)
      return { success: false, error: error.message }
    }
  }

  async login(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        email,
        password
      )

      if (!userCredential.user.emailVerified) {
        throw new Error('Veuillez vérifier votre email avant de vous connecter')
      }

      // Update last login
      await this.updateUserDocument(userCredential.user.uid, {
        lastLogin: serverTimestamp()
      })

      this.logEvent('login', { method: 'email' })
      return { success: true, user: userCredential.user }
    } catch (error: any) {
      this.handleFirebaseError(error)
      return { success: false, error: error.message }
    }
  }

  async logout() {
    try {
      await signOut(this.auth)
      this.logEvent('logout')
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async resetPassword(email: string) {
    try {
      await sendPasswordResetEmail(this.auth, email)
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Firestore methods
  async createUserDocument(userId: string, data: any) {
    try {
      await setDoc(doc(this.db, 'users', userId), data)
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async getUserDocument(userId: string) {
    try {
      const docRef = doc(this.db, 'users', userId)
      const docSnap = await getDoc(docRef)
      
      if (docSnap.exists()) {
        return { success: true, data: docSnap.data() }
      } else {
        return { success: false, error: 'User not found' }
      }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async updateUserDocument(userId: string, data: any) {
    try {
      await updateDoc(doc(this.db, 'users', userId), data)
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Books methods
  async getBook(bookId: string) {
    try {
      const docRef = doc(this.db, 'books', bookId)
      const docSnap = await getDoc(docRef)
      
      if (docSnap.exists()) {
        return { success: true, data: docSnap.data() }
      } else {
        return { success: false, error: 'Book not found' }
      }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async getAllBooks() {
    try {
      const q = query(
        collection(this.db, 'books'),
        orderBy('createdAt', 'desc')
      )
      const querySnapshot = await getDocs(q)
      
      const books: any[] = []
      querySnapshot.forEach((doc) => {
        books.push({ id: doc.id, ...doc.data() })
      })
      
      return { success: true, data: books }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async updateBookProgress(userId: string, bookId: string, progress: any) {
    try {
      const progressRef = doc(this.db, 'progress', `${userId}_${bookId}`)
      await setDoc(progressRef, {
        userId,
        bookId,
        ...progress,
        updatedAt: serverTimestamp()
      }, { merge: true })
      
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async getBookProgress(userId: string, bookId: string) {
    try {
      const progressRef = doc(this.db, 'progress', `${userId}_${bookId}`)
      const docSnap = await getDoc(progressRef)
      
      if (docSnap.exists()) {
        return { success: true, data: docSnap.data() }
      } else {
        return { success: true, data: null }
      }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Quiz methods
  async getQuiz(bookId: string) {
    try {
      const q = query(
        collection(this.db, 'quizzes'),
        where('bookId', '==', bookId),
        limit(1)
      )
      const querySnapshot = await getDocs(q)
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0]
        return { success: true, data: { id: doc.id, ...doc.data() } }
      } else {
        return { success: false, error: 'Quiz not found' }
      }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async saveQuizResult(userId: string, quizId: string, result: any) {
    try {
      const resultRef = doc(collection(this.db, 'quizResults'))
      await setDoc(resultRef, {
        userId,
        quizId,
        ...result,
        completedAt: serverTimestamp()
      })

      // Update user stats
      await this.updateUserStats(userId, result)

      // Update quiz attempts
      await this.updateQuizAttempts(userId, quizId)

      return { success: true, id: resultRef.id }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  async getUserQuizResults(userId: string) {
    try {
      const q = query(
        collection(this.db, 'quizResults'),
        where('userId', '==', userId),
        orderBy('completedAt', 'desc'),
        limit(20)
      )
      const querySnapshot = await getDocs(q)
      
      const results: any[] = []
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() })
      })
      
      return { success: true, data: results }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Analytics
  logEvent(eventName: string, eventParams?: { [key: string]: any }) {
    if (this.analytics) {
      logEvent(this.analytics, eventName, eventParams)
    }
  }

  // Error handling
  private handleFirebaseError(error: any) {
    const errorMessages: { [key: string]: string } = {
      'auth/email-already-in-use': 'Cet email est déjà utilisé',
      'auth/invalid-email': 'Email invalide',
      'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères',
      'auth/user-not-found': 'Utilisateur non trouvé',
      'auth/wrong-password': 'Mot de passe incorrect',
      'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard',
      'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion',
    }
    
    error.message = errorMessages[error.code] || error.message
  }

  private async updateUserStats(userId: string, result: any) {
    const userRef = doc(this.db, 'users', userId)
    
    await updateDoc(userRef, {
      'stats.totalQuizzes': increment(1),
      'stats.averageScore': increment(result.score / 100),
      'stats.totalPoints': increment(result.points || 0),
      'stats.streak': increment(1),
      lastActivity: serverTimestamp()
    })

    if (result.score >= 80) {
      await updateDoc(userRef, {
        'stats.completedBooks': increment(1)
      })
    }
  }

  private async updateQuizAttempts(userId: string, quizId: string) {
    const attemptsRef = doc(this.db, 'quizAttempts', `${userId}_${quizId}`)
    const attemptsSnap = await getDoc(attemptsRef)
    
    const currentAttempts = attemptsSnap.exists() 
      ? attemptsSnap.data().attempts 
      : 0
    
    await setDoc(attemptsRef, {
      userId,
      quizId,
      attempts: currentAttempts + 1,
      lastAttempt: serverTimestamp()
    }, { merge: true })
  }
}

// Export singleton instance
export const firebaseService = FirebaseService.getInstance()
export { onAuthStateChanged }
export type { DocumentData, QuerySnapshot, DocumentSnapshot }