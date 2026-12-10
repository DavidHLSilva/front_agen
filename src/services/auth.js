import { request } from './api.js'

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
