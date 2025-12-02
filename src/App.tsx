import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import LoadingSpinner from './components/ui/LoadingSpinner'

// Lazy load pages for better performance
const HomePage = React.lazy(() => import('./pages/Home/HomePage'))
const DashboardPage = React.lazy(() => import('./pages/Dashboard/DashboardPage'))
const LibraryPage = React.lazy(() => import('./pages/Library/LibraryPage'))
const ReaderPage = React.lazy(() => import('./pages/Reader/ReaderPage'))
const QuizPage = React.lazy(() => import('./pages/Quiz/QuizPage'))
const ScoresPage = React.lazy(() => import('./pages/Scores/ScoresPage'))
const SettingsPage = React.lazy(() => import('./pages/Settings/SettingsPage'))
const ProfilePage = React.lazy(() => import('./pages/Profile/ProfilePage'))
const NotFoundPage = React.lazy(() => import('./pages/NotFound/NotFoundPage'))

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
)

// Simple layout component
const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-50">
    {children}
  </div>
)

// Protected route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

// Public route wrapper (redirect if already logged in)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <PageLoader />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <HomePage />
            </PublicRoute>
          }
        />

        {/* Protected routes with layout */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <Layout>
                <LibraryPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reader/:bookId"
          element={
            <ProtectedRoute>
              <Layout>
                <ReaderPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/quiz/:bookId"
          element={
            <ProtectedRoute>
              <Layout>
                <QuizPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/scores"
          element={
            <ProtectedRoute>
              <Layout>
                <ScoresPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <SettingsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <ProfilePage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* 404 page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export default App