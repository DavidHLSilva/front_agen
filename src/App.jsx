import { useEffect, useState } from 'react'
import {
  getCurrentUser,
  login,
  logout,
  refreshSession,
} from './services/auth.js'
import './App.css'

const SESSION_KEY = 'agenda.session'

function getStoredSession() {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY)
    if (!stored) return null

    const session = JSON.parse(stored)
    if (
      typeof session.accessToken !== 'string' ||
      typeof session.expiresAt !== 'number'
    ) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }

    return session
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

function saveSession(authResponse) {
  const session = {
    accessToken: authResponse.access_token,
    expiresAt: Date.now() + authResponse.expires_in * 1000,
    user: authResponse.user,
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

function formatError(error) {
  if (error instanceof TypeError) {
    return 'No fue posible conectar con la API. Comprueba tu conexión e inténtalo de nuevo.'
  }
  return error.message || 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}

function BrandMark({ compact = false }) {
  return (
    <span className={`brand-mark${compact ? ' brand-mark--compact' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <rect x="4" y="6" width="24" height="22" rx="5" />
        <path d="M10 3v6M22 3v6M4 13h24M11 18h3M18 18h3M11 23h3" />
      </svg>
    </span>
  )
}

function LoginView({ onLogin, isSubmitting, error }) {
  const [correo, setCorreo] = useState('')
  const [contrasenia, setContrasenia] = useState('')
  const [formError, setFormError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (!correo.trim() || !contrasenia) {
      setFormError('Ingresa tu correo y contraseña para continuar.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setFormError('Ingresa un correo electrónico válido.')
      return
    }

    await onLogin({ correo: correo.trim(), contrasenia }).catch((submitError) => {
      setFormError(formatError(submitError))
    })
  }

  const visibleError = formError || error

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Agenda Cultural">
        <div className="showcase-top">
          <BrandMark />
          <span className="showcase-brand">Agenda Cultural</span>
        </div>

        <div className="showcase-content">
          <p className="eyebrow">CULTURA QUE NOS ENCUENTRA</p>
          <h1>Tu ciudad está llena de historias.</h1>
          <p className="showcase-description">
            Organiza y descubre los eventos culturales que dan vida a tu comunidad.
          </p>
          <div className="showcase-note">
            <span className="showcase-note-icon" aria-hidden="true">
              <CalendarIcon />
            </span>
            <span>
              <strong>Un espacio para todos</strong>
              <span>Gestión sencilla, cultura cercana.</span>
            </span>
          </div>
        </div>

        <div className="showcase-footer">
          <span className="showcase-orbit showcase-orbit--one" aria-hidden="true" />
          <span className="showcase-orbit showcase-orbit--two" aria-hidden="true" />
          <p>Encuentra. Comparte. Vive la cultura.</p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand">
            <BrandMark compact />
            <span>Agenda Cultural</span>
          </div>

          <div className="login-heading">
            <span className="login-kicker">Bienvenido de nuevo</span>
            <h2>Inicia sesión</h2>
            <p>Ingresa tus datos para acceder a tu espacio.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="correo">Correo electrónico</label>
              <div className="input-wrap">
                <MailIcon />
                <input
                  autoComplete="email"
                  id="correo"
                  name="correo"
                  type="email"
                  value={correo}
                  onChange={(event) => setCorreo(event.target.value)}
                  placeholder="nombre@ejemplo.com"
                  aria-describedby={visibleError ? 'login-error' : undefined}
                  aria-invalid={Boolean(visibleError)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contrasenia">Contraseña</label>
              <div className="input-wrap">
                <LockIcon />
                <input
                  autoComplete="current-password"
                  id="contrasenia"
                  name="contrasenia"
                  type="password"
                  value={contrasenia}
                  onChange={(event) => setContrasenia(event.target.value)}
                  placeholder="Escribe tu contraseña"
                  aria-describedby={visibleError ? 'login-error' : undefined}
                  aria-invalid={Boolean(visibleError)}
                  required
                />
              </div>
            </div>

            {visibleError && (
              <p className="form-alert" id="login-error" role="alert">
                <AlertIcon />
                <span>{visibleError}</span>
              </p>
            )}

            <button className="button button--primary login-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Validando acceso…
                </>
              ) : (
                <>
                  Ingresar
                  <ArrowIcon />
                </>
              )}
            </button>
          </form>

          <p className="login-footnote">
            ¿Necesitas acceso? Solicítalo al administrador de tu agenda.
          </p>
        </div>
        <p className="copyright">Agenda Cultural <span aria-hidden="true">·</span> Tu comunidad, en un solo lugar</p>
      </section>
    </main>
  )
}

function DashboardView({ session, onLogout, isLoggingOut, error }) {
  const isAdmin = session.user.tipo === 'admin'
  const firstName = session.user.nombre || 'Usuario'
  const title = isAdmin ? 'Panel de administración' : 'Agenda de eventos'
  const description = isAdmin
    ? 'Administra los accesos y organiza las categorías de tu agenda cultural.'
    : 'Prepara y gestiona las actividades culturales de tu comunidad.'

  return (
    <main className="dashboard-page">
      <header className="app-header">
        <a className="app-brand" href="#inicio" aria-label="Agenda Cultural, inicio">
          <BrandMark compact />
          <span>Agenda <strong>Cultural</strong></span>
        </a>
        <div className="header-account">
          <span className={`role-pill${isAdmin ? ' role-pill--admin' : ''}`}>
            <span className="role-dot" />
            {isAdmin ? 'Administrador' : 'Usuario'}
          </span>
          <span className="account-name">{firstName}</span>
          <button
            className="button button--logout"
            disabled={isLoggingOut}
            onClick={onLogout}
            type="button"
          >
            <LogoutIcon />
            <span>{isLoggingOut ? 'Saliendo…' : 'Cerrar sesión'}</span>
          </button>
        </div>
      </header>

      <div className={`dashboard-main${isAdmin ? ' dashboard-main--admin' : ''}`} id="inicio">
        <section className="welcome-banner">
          <div className="welcome-copy">
            <p className="eyebrow">{isAdmin ? 'ESPACIO DE ADMINISTRACIÓN' : 'ESPACIO DE ORGANIZACIÓN'}</p>
            <h1>{title}</h1>
            <p>{description}</p>
            <span className="welcome-greeting">Hola, {firstName} <span aria-hidden="true">✦</span></span>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-card art-card--back">
              <span />
              <span />
              <span />
            </div>
            <div className="art-card art-card--front">
              <CalendarIcon />
              <span className="art-card-line" />
              <span className="art-card-line art-card-line--short" />
              <span className="art-card-dot" />
            </div>
            <span className="art-spark art-spark--one">✳</span>
            <span className="art-spark art-spark--two">✦</span>
          </div>
        </section>

        {error && (
          <p className="dashboard-alert" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </p>
        )}

        <section className="workspace-section" aria-labelledby="workspace-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">TU ESPACIO DE TRABAJO</p>
              <h2 id="workspace-title">
                {isAdmin ? 'Gestión de la agenda' : 'Tus eventos'}
              </h2>
            </div>
            <span className="workspace-status">
              <span className="status-dot" />
              Espacio listo
            </span>
          </div>

          {isAdmin ? (
            <div className="module-grid">
              <ModuleCard
                icon={<PeopleIcon />}
                label="USUARIOS"
                title="Gestión de usuarios"
                description="Aquí podrás administrar las cuentas y sus accesos."
                tone="blue"
              />
              <ModuleCard
                icon={<CategoryIcon />}
                label="CATEGORÍAS"
                title="Categorías culturales"
                description="Aquí podrás organizar los temas de los eventos."
                tone="mint"
              />
            </div>
          ) : (
            <div className="empty-events">
              <div className="empty-illustration" aria-hidden="true">
                <CalendarIcon />
                <span className="empty-spark empty-spark--one">✦</span>
                <span className="empty-spark empty-spark--two">✳</span>
              </div>
              <div className="empty-copy">
                <span className="empty-label">AGENDA PERSONAL</span>
                <h3>Tu espacio está listo</h3>
                <p>
                  Aquí aparecerán tus eventos culturales. Próximamente podrás
                  crear y administrar actividades desde esta vista.
                </p>
              </div>
              <span className="coming-soon">Sin eventos todavía</span>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>Agenda Cultural</span>
          <span>Un lugar para hacer crecer la cultura local.</span>
        </footer>
      </div>
    </main>
  )
}

function ModuleCard({ icon, label, title, description, tone }) {
  return (
    <article className="module-card">
      <div className={`module-icon module-icon--${tone}`} aria-hidden="true">
        {icon}
      </div>
      <div className="module-copy">
        <span className="module-label">{label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <span className="module-placeholder">
          <span className="status-dot" />
          Vista inicial
        </span>
      </div>
      <span className="module-arrow" aria-hidden="true"><ArrowIcon /></span>
    </article>
  )
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10 17l5-5-5-5M15 12H3M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16.5h.01" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20v-1.5a6.5 6.5 0 0 1 13 0V20h-13ZM16 5a3.5 3.5 0 0 1 0 6.8M18 14a5.5 5.5 0 0 1 3.5 5.1V20H19" />
    </svg>
  )
}

function CategoryIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </svg>
  )
}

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
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(restoredSession))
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

  return (
    <DashboardView
      error={dashboardError}
      isLoggingOut={isLoggingOut}
      onLogout={handleLogout}
      session={session}
    />
  )
}

export default App
