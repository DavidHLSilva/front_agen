import { request } from './api.js'

export function listCategorias({ token, search, page, perPage, signal }) {
  return request('/categorias', {
    token,
    signal,
    query: { search, page, per_page: perPage },
  })
}

export function createCategoria(token, categoria) {
  return request('/categorias', { token, body: { categoria } })
}

export function updateCategoria(token, id, categoria) {
  return request(`/categorias/${id}`, {
    token,
    method: 'PUT',
    body: { categoria },
  })
}

export function deleteCategoria(token, id) {
  return request(`/categorias/${id}`, { token, method: 'DELETE' })
}
