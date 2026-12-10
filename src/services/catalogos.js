import { request } from './api.js'

export function listCategoriasCatalogo({ token, search, perPage = 100, signal }) {
  return request('/catalogos/categorias', {
    token,
    signal,
    query: { search, per_page: perPage },
  })
}

export function listColoniasCatalogo({ token, search, perPage = 30, signal }) {
  return request('/catalogos/colonias', {
    token,
    signal,
    query: { search, per_page: perPage },
  })
}
