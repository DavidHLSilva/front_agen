const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function getMessage(payload, status) {
  if (payload?.errors && typeof payload.errors === 'object') {
    const validationMessages = Object.values(payload.errors)
      .flat()
      .filter((message) => typeof message === 'string')
    if (validationMessages.length > 0) return validationMessages.join(' ')
  }
  if (typeof payload?.message === 'string') return payload.message
  return `La solicitud falló (HTTP ${status}).`
}

async function request(path, { token, body, signal } = {}) {
  if (!API_URL) {
    throw new Error('Falta configurar VITE_API_URL para conectar con la API.')
  }

  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new TypeError('No fue posible conectar con la API.', { cause: error })
  }

  if (response.status === 204) return null
  
  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error('La API devolvió una respuesta no válida.')
  }

  if (!response.ok) {
    throw new ApiError(getMessage(payload, response.status), response.status)
  }
  
  return payload
}

function getUser(payload) {
  const user = payload?.user ?? payload?.data ?? payload
  if (!user || typeof user !== 'object' || typeof user.tipo !== 'string') {
    throw new Error('La API no devolvió un perfil de usuario válido.')
  }
  return user
}

function getAuthResponse(payload) {
  if (
    typeof payload?.access_token !== 'string' ||
    !Number.isFinite(payload.expires_in) ||
    payload.expires_in <= 0
  ) {
    throw new Error('La API devolvió datos de sesión incompletos.')
  }

  return {
    access_token: payload.access_token,
    expires_in: payload.expires_in,
    user: getUser(payload),
  }
}

export async function login(credentials) {
  const payload = await request('/auth/login', { body: credentials })
  return getAuthResponse(payload)
}

export async function getCurrentUser(token, signal) {
  const payload = await request('/auth/me', { token, signal })
  return getUser(payload)
}

export async function refreshSession(token) {
  const payload = await request('/auth/refresh', { token, body: {} })
  return getAuthResponse(payload)
}

export function logout(token) {
  return request('/auth/logout', { token, body: {} })
}
