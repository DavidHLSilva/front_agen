import { useCallback, useEffect, useState } from 'react'
import BrandMark from './components/BrandMark.jsx'
import {
  getCurrentUser,
  login,
  logout,
  refreshSession,
} from './services/auth.js'
import {
  clearSession,
  formatError,
  getStoredSession,
  persistSession,
  saveSession,
} from './utils/session.js'
import AdminDashboard from './views/AdminDashboard.jsx'
import LoginView from './views/LoginView.jsx'
import UserDashboard from './views/UserDashboard.jsx'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
  const [isRestoring, setIsRestoring] = useState(() => Boolean(getStoredSession()))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [authError, setAuthError] = useState('')
  const [dashboardError, setDashboardError] = useState('')

  useEffect(() => {
    const storedSession = getStoredSession()
    if (!storedSession) return undefined

    const controller = new AbortController()
    getCurrentUser(storedSession.accessToken, controller.signal)
      .then((user) => {
        if (user.tipo !== 'admin' && user.tipo !== 'user') {
          throw new Error('Tu cuenta no tiene un rol válido para acceder.')
        }
        const restoredSession = { ...storedSession, user }
        persistSession(restoredSession)
        setSession(restoredSession)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        clearSession()
        if (error.status === 401) {
          setAuthError('Tu sesión expiró. Inicia sesión nuevamente.')
        } else {
          setAuthError(formatError(error))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsRestoring(false)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!session) return undefined

    const refreshIn = Math.max(session.expiresAt - Date.now() - 60_000, 1000)
    const timer = window.setTimeout(async () => {
      try {
        const refreshed = await refreshSession(session.accessToken)
        const nextSession = saveSession(refreshed)
        setSession(nextSession)
      } catch (error) {
        clearSession()
        setSession(null)
        setAuthError(`La sesión no pudo renovarse. ${formatError(error)}`)
      }
    }, refreshIn)

    return () => window.clearTimeout(timer)
  }, [session])

  const handleSessionExpired = useCallback(() => {
    clearSession()
    setSession(null)
    setAuthError('Tu sesión expiró. Inicia sesión nuevamente.')
  }, [])

  async function handleLogin(credentials) {
    setIsSubmitting(true)
    setAuthError('')
    try {
      const authResponse = await login(credentials)
      if (authResponse.user.tipo !== 'admin' && authResponse.user.tipo !== 'user') {
        throw new Error('Tu cuenta no tiene un rol válido para acceder.')
      }
      const nextSession = saveSession(authResponse)
      setSession(nextSession)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    if (!session) return
    setIsLoggingOut(true)
    setDashboardError('')
    try {
      await logout(session.accessToken)
    } catch (error) {
      setDashboardError(`La sesión local se cerró, pero la API no confirmó el cierre. ${formatError(error)}`)
    } finally {
      clearSession()
      setSession(null)
      setIsLoggingOut(false)
    }
  }

  if (isRestoring) {
    return (
      <main className="loading-screen" aria-live="polite">
        <BrandMark />
        <span className="spinner spinner--brand" aria-hidden="true" />
        <p>Preparando tu agenda…</p>
      </main>
    )
  }

  if (!session) {
    return (
      <LoginView
        error={authError}
        isSubmitting={isSubmitting}
        onLogin={handleLogin}
      />
    )
  }

  const Dashboard = session.user.tipo === 'admin' ? AdminDashboard : UserDashboard

  return (
    <Dashboard
      error={dashboardError}
      isLoggingOut={isLoggingOut}
      onLogout={handleLogout}
      onSessionExpired={handleSessionExpired}
      session={session}
    />
  )
}

export default App
