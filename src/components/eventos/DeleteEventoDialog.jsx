import { useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { deleteEvento } from '../../services/eventos.js'
import { formatError } from '../../utils/session.js'

export default function DeleteEventoDialog({ evento, token, onClose, onDeleted, onUnauthorized }) {
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setError('')
    setIsDeleting(true)
    try {
      await deleteEvento(token, evento.id)
      onDeleted('Evento eliminado correctamente.')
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
    <Modal title="Eliminar evento" titleId="evento-delete-title" onClose={() => !isDeleting && onClose()}>
      <div className="modal-form">
        <p className="modal-text">
          ¿Seguro que quieres eliminar <strong>{evento.titulo}</strong>? Dejará de aparecer en la agenda.
        </p>
        {error && (
          <p className="form-alert" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </p>
        )}
        <div className="modal-actions">
          <button className="button button--secondary" disabled={isDeleting} onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="button button--danger" disabled={isDeleting} onClick={handleDelete} type="button">
            {isDeleting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Eliminando…
              </>
            ) : 'Eliminar evento'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
