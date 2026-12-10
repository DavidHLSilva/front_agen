import { useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { deleteCategoria } from '../../services/categorias.js'
import { formatError } from '../../utils/session.js'

export default function DeleteCategoriaDialog({ categoria, token, onClose, onDeleted, onUnauthorized }) {
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  function requestClose() {
    if (!isDeleting) onClose()
  }

  async function handleDelete() {
    setError('')
    setIsDeleting(true)
    try {
      await deleteCategoria(token, categoria.id)
      onDeleted('Categoría eliminada correctamente.')
    } catch (deleteError) {
      if (deleteError.status === 401) {
        onUnauthorized()
        return
      }
      setError(formatError(deleteError))
      setIsDeleting(false)
    }
  }

  return (
    <Modal title="Eliminar categoría" titleId="categoria-delete-title" onClose={requestClose}>
      <div className="modal-form">
        <p className="modal-text">
          ¿Seguro que quieres eliminar la categoría <strong>{categoria.categoria}</strong>? Dejará de aparecer en la agenda.
        </p>

        {error && (
          <p className="form-alert" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </p>
        )}

        <div className="modal-actions">
          <button
            className="button button--secondary"
            disabled={isDeleting}
            onClick={requestClose}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="button button--danger"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Eliminando…
              </>
            ) : (
              'Eliminar categoría'
            )}
          </button>
        </div>
      </div>
    </Modal>
  )
}
