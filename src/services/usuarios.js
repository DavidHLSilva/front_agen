import { request } from './api.js'

export function listUsuarios({ token, search, page, perPage, signal }) {
  return request('/usuarios', {
    token,
    signal,
    query: { search, page, per_page: perPage },
  })
}

export function createUsuario(token, data) {
  return request('/usuarios', { token, body: data })
}

export function updateUsuario(token, id, data) {
  return request(`/usuarios/${id}`, { token, method: 'PUT', body: data })
}

export function deleteUsuario(token, id) {
  return request(`/usuarios/${id}`, { token, method: 'DELETE' })
}
