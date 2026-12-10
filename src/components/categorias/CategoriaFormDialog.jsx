import { useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { createCategoria, updateCategoria } from '../../services/categorias.js'
import { formatError } from '../../utils/session.js'

const MAX_LENGTH = 250

export default function CategoriaFormDialog({
  categoria,
  token,
  onClose,
  onSaved,
  onUnauthorized,
}) {
  const isEditing = Boolean(categoria)
  const [nombre, setNombre] = useState(categoria?.categoria ?? '')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function requestClose() {
    if (!isSubmitting) onClose()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const value = nombre.trim()

    if (!value) {
      setError('Escribe el nombre de la categoría.')
      return
    }
    if (value.length > MAX_LENGTH) {
      setError(`El nombre no puede superar ${MAX_LENGTH} caracteres.`)
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      if (isEditing) {
        await updateCategoria(token, categoria.id, value)
      } else {
        await createCategoria(token, value)
      }
      onSaved(isEditing ? 'Categoría actualizada correctamente.' : 'Categoría creada correctamente.')
    } catch (submitError) {
      if (submitError.status === 401) {
        onUnauthorized()
        return
      }
      setError(formatError(submitError))
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title={isEditing ? 'Editar categoría' : 'Nueva categoría'}
      titleId="categoria-form-title"
      onClose={requestClose}
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="categoria-nombre">Nombre de la categoría</label>
          <div className="input-wrap">
            <input
              autoComplete="off"
              autoFocus
              id="categoria-nombre"
              maxLength={MAX_LENGTH}
              name="categoria"
              onChange={(event) => setNombre(event.target.value)}
              placeholder="Ej. Música"
              required
              type="text"
              value={nombre}
              aria-describedby={error ? 'categoria-error' : undefined}
              aria-invalid={Boolean(error)}
            />
          </div>
        </div>

        {error && (
          <p className="form-alert" id="categoria-error" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </p>
        )}

        <div className="modal-actions">
          <button
            className="button button--secondary"
            disabled={isSubmitting}
            onClick={requestClose}
            type="button"
          >
            Cancelar
          </button>
          <button className="button button--primary" disabled={isSubmitting} type="submit">
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Guardando…
              </>
            ) : (
              isEditing ? 'Guardar cambios' : 'Crear categoría'
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
