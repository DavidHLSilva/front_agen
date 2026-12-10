import { request } from './api.js'

export function listEventos({ token, search, categoria, fechaDesde, page, perPage, signal }) {
  return request('/eventos', {
    token,
    signal,
    query: {
      search,
      categoria,
      fecha_desde: fechaDesde,
      page,
      per_page: perPage,
    },
  })
}

function toPayload(values, image, removeImage) {
  if (!image && !removeImage) return values

  const formData = new FormData()
  Object.entries(values).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => formData.append(`${key}[${index}]`, entry))
    } else if (value !== undefined && value !== '') {
      formData.append(key, value ?? '')
    }
  })
  if (image) formData.append('imagen', image)
  if (removeImage) formData.append('remove_image', '1')
  return formData
}

export function createEvento(token, values, image) {
  return request('/eventos', {
    token,
    body: toPayload(values, image, false),
  })
}

export function updateEvento(token, id, values, { image, removeImage }) {
  const body = toPayload(values, image, removeImage)
  if (body instanceof FormData) {
    body.append('_method', 'PUT')
    return request(`/eventos/${id}`, { token, method: 'POST', body })
  }
  return request(`/eventos/${id}`, { token, method: 'PUT', body })
}

export function deleteEvento(token, id) {
  return request(`/eventos/${id}`, { token, method: 'DELETE' })
}
