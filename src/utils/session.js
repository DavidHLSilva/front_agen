const SESSION_KEY = 'agenda.session'

export function getStoredSession() {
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

export function persistSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function saveSession(authResponse) {
  const session = {
    accessToken: authResponse.access_token,
    expiresAt: Date.now() + authResponse.expires_in * 1000,
    user: authResponse.user,
  }
  persistSession(session)
  return session
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function formatError(error) {
  if (error instanceof TypeError) {
    return 'No fue posible conectar con la API. Comprueba tu conexión e inténtalo de nuevo.'
  }
  return error.message || 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}
