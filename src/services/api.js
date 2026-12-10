const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export class ApiError extends Error {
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

export async function request(path, { token, body, method, query, signal } = {}) {
  if (!API_URL) {
    throw new Error('Falta configurar VITE_API_URL para conectar con la API.')
  }

  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'

  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value)
  })
  const queryString = params.toString()

  let response
  try {
    response = await fetch(`${API_URL}${path}${queryString ? `?${queryString}` : ''}`, {
      method: method ?? (body === undefined ? 'GET' : 'POST'),
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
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
