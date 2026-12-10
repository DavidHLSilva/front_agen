import { useState } from 'react'
import BrandMark from '../components/BrandMark.jsx'
import {
  AlertIcon,
  ArrowIcon,
  CalendarIcon,
  LockIcon,
  MailIcon,
} from '../components/icons.jsx'
import { formatError } from '../utils/session.js'

export default function LoginView({ onLogin, isSubmitting, error }) {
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
