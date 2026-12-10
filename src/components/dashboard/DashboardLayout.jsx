import BrandMark from '../BrandMark.jsx'
import { AlertIcon, CalendarIcon, LogoutIcon } from '../icons.jsx'
import QuickNote from './QuickNote.jsx'

export default function DashboardLayout({
  role,
  roleLabel,
  workspaceNavLabel,
  user,
  onLogout,
  isLoggingOut,
  error,
  hero,
  workspace,
  spotlight,
  notes,
  notesContent,
  children,
}) {
  const isAdmin = role === 'admin'
  const firstName = user.nombre || 'Usuario'

  return (
    <main className={`agenda-shell agenda-shell--${role}`}>
      <header className="agenda-topbar">
        <a className="app-brand" href="#inicio" aria-label="Agenda Cultural, inicio">
          <BrandMark compact />
          <span>Agenda <strong>Cultural</strong></span>
        </a>
        <nav className="agenda-nav" aria-label="Navegación principal">
          <a className="agenda-nav-link agenda-nav-link--active" href="#inicio">Inicio</a>
          <a className="agenda-nav-link" href="#workspace">{workspaceNavLabel}</a>
          <a className="agenda-nav-link" href="#resumen">Acerca de</a>
        </nav>
        <div className="agenda-account">
          <span className={`role-pill${isAdmin ? ' role-pill--admin' : ''}`}>
            <span className="role-dot" />
            {roleLabel}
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
              {hero.eyebrow}
            </p>
            <h1>{hero.title}</h1>
            <p>{hero.description}</p>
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
              <h2 id="workspace-title">{workspace.title}</h2>
            </div>
            <span className="agenda-workspace-status">
              <span className="status-dot" />
              {workspace.status}
            </span>
          </div>
          {children}
        </section>
      </div>

      <section className="agenda-spotlight" aria-label="Agenda Cultural">
        <div className="agenda-spotlight-copy">
          <span>{spotlight.kicker}</span>
          <h2>{spotlight.title}</h2>
          <p>{spotlight.description}</p>
        </div>
        <div className="agenda-spotlight-accent">
          <span className="spotlight-icon"><CalendarIcon /></span>
          <div>
            <strong>{spotlight.badgeTitle}</strong>
            <span>{spotlight.badgeDetail}</span>
          </div>
          <span className="spotlight-decoration" aria-hidden="true">✳</span>
        </div>
      </section>

      <section className="agenda-notes" id="resumen" aria-label="Resumen de tu espacio">
        {notesContent ?? notes.map((note, index) => (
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
