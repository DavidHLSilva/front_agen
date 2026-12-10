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
  const quickNotes = isAdmin
    ? [
        { icon: <PeopleIcon />, title: 'Usuarios', detail: 'Accesos y perfiles de la agenda.' },
        { icon: <CategoryIcon />, title: 'Categorías', detail: 'Organización de temas culturales.' },
        { icon: <CalendarIcon />, title: 'Administración', detail: 'Un espacio para coordinar la comunidad.' },
      ]
    : [
        { icon: <CalendarIcon />, title: 'Tus eventos', detail: 'Las actividades que organices.' },
        { icon: <CategoryIcon />, title: 'Descubrimiento', detail: 'Temas para explorar en tu comunidad.' },
        { icon: <PeopleIcon />, title: 'Comunidad', detail: 'Cultura local en un mismo lugar.' },
      ]

  return (
    <main className={`agenda-shell${isAdmin ? ' agenda-shell--admin' : ' agenda-shell--user'}`}>
      <header className="agenda-topbar">
        <a className="app-brand" href="#inicio" aria-label="Agenda Cultural, inicio">
          <BrandMark compact />
          <span>Agenda <strong>Cultural</strong></span>
        </a>
        <nav className="agenda-nav" aria-label="Navegación principal">
          <a className="agenda-nav-link agenda-nav-link--active" href="#inicio">Inicio</a>
          <a className="agenda-nav-link" href="#workspace">
            {isAdmin ? 'Gestión' : 'Mi agenda'}
          </a>
          <a className="agenda-nav-link" href="#resumen">Acerca de</a>
        </nav>
        <div className="agenda-account">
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

      <section className="agenda-hero" id="inicio">
        <div className="agenda-hero-inner">
          <div className="agenda-hero-copy">
            <p className="agenda-eyebrow">
              <span />
              {isAdmin ? 'ESPACIO DE ADMINISTRACIÓN' : 'AGENDA DE TU COMUNIDAD'}
            </p>
            <h1>{isAdmin ? 'La cultura empieza con una buena organización.' : 'La cultura de tu ciudad, más cerca.'}</h1>
            <p>
              {isAdmin
                ? 'Gestiona los perfiles y las categorías que dan forma a la agenda cultural.'
                : 'Prepara y descubre las actividades culturales que hacen comunidad.'}
            </p>
            <span className="agenda-hero-greeting">Hola, {firstName} <span aria-hidden="true">✦</span></span>
          </div>
          <div className="agenda-hero-art" aria-hidden="true">
            <div className="agenda-art-circle" />
            <div className="agenda-art-card agenda-art-card--back">
              <span /><span /><span />
            </div>
            <div className="agenda-art-card agenda-art-card--front">
              <CalendarIcon />
              <i /><i /><i />
            </div>
            <span className="agenda-art-spark agenda-art-spark--one">✳</span>
            <span className="agenda-art-spark agenda-art-spark--two">✦</span>
          </div>
        </div>
      </section>

      <div className="agenda-content">
        {error && (
          <p className="agenda-alert" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </p>
        )}

        <section className="agenda-workspace" id="workspace" aria-labelledby="workspace-title">
          <div className="agenda-section-heading">
            <div>
              <p className="agenda-section-kicker">TU ESPACIO DE TRABAJO</p>
              <h2 id="workspace-title">{isAdmin ? 'Gestión de la agenda' : 'Tu agenda cultural'}</h2>
            </div>
            <span className="agenda-workspace-status">
              <span className="status-dot" />
              {isAdmin ? 'Panel listo' : 'Agenda lista'}
            </span>
          </div>

          {isAdmin ? (
            <div className="agenda-resource-list">
              <ResourceCard
                icon={<PeopleIcon />}
                label="USUARIOS"
                title="Gestión de usuarios"
                description="Administra las cuentas y los accesos de quienes colaboran en la agenda."
                tone="blue"
                status="Vista inicial"
              />
              <ResourceCard
                icon={<CategoryIcon />}
                label="CATEGORÍAS"
                title="Categorías culturales"
                description="Organiza los temas que ayudan a descubrir los eventos culturales."
                tone="mint"
                status="Vista inicial"
              />
            </div>
          ) : (
            <ResourceCard
              icon={<CalendarIcon />}
              label="AGENDA PERSONAL"
              title="Todavía no hay eventos"
              description="Cuando organices actividades culturales, aparecerán aquí para que puedas consultarlas."
              tone="mint"
              status="Sin eventos"
            />
          )}
        </section>

      </div>

      <section className="agenda-spotlight" aria-label="Agenda Cultural">
        <div className="agenda-spotlight-copy">
          <span>{isAdmin ? 'CULTURA BIEN ORGANIZADA' : 'CULTURA PARA COMPARTIR'}</span>
          <h2>{isAdmin ? 'Una agenda clara hace comunidad.' : 'Cada evento crea un encuentro.'}</h2>
          <p>
            {isAdmin
              ? 'Un espacio pensado para mantener la información cultural al alcance de todos.'
              : 'Tu espacio reúne las actividades que conectan a las personas con su comunidad.'}
          </p>
        </div>
        <div className="agenda-spotlight-accent">
          <span className="spotlight-icon"><CalendarIcon /></span>
          <div>
            <strong>{isAdmin ? 'Panel de administrador' : 'Tu espacio cultural'}</strong>
            <span>{isAdmin ? 'Usuarios y categorías' : 'Eventos de tu comunidad'}</span>
          </div>
          <span className="spotlight-decoration" aria-hidden="true">✳</span>
        </div>
      </section>

      <section className="agenda-notes" id="resumen" aria-label="Resumen de tu espacio">
        {quickNotes.map((note, index) => (
          <QuickNote key={note.title} {...note} featured={index === 1} />
        ))}
      </section>

      <footer className="agenda-footer">
        <span className="agenda-footer-marks" aria-hidden="true"><i /><i /><i /></span>
        <span>Agenda Cultural</span>
        <span>Tu comunidad, en un solo lugar.</span>
      </footer>
    </main>
  )
}

function ResourceCard({ icon, label, title, description, tone, status }) {
  return (
    <article className="agenda-resource-card">
      <div className={`resource-art resource-art--${tone}`} aria-hidden="true">
        <span className="resource-art-orbit" />
        <div className="resource-art-panel">
          {icon}
          <i /><i /><i />
        </div>
        <span className="resource-art-spark">✦</span>
      </div>
      <div className="resource-copy">
        <span className="resource-label">{label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <span className="resource-status"><i />{status}</span>
      </div>
      <span className="resource-details" aria-hidden="true">
        <i /><i /><i />
        <span><i /><i /></span>
      </span>
    </article>
  )
}

function QuickNote({ icon, title, detail, featured }) {
  return (
    <article className={`agenda-note${featured ? ' agenda-note--featured' : ''}`}>
      <span className="agenda-note-icon" aria-hidden="true">{icon}</span>
      <span className="agenda-note-title">{title}</span>
      <span className="agenda-note-detail">{detail}</span>
      <span className="agenda-note-lines" aria-hidden="true"><i /><i /></span>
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
