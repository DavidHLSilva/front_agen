import { useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { deleteUsuario } from '../../services/usuarios.js'
import { formatError } from '../../utils/session.js'

export default function DeleteUsuarioDialog({ usuario, token, onClose, onDeleted, onUnauthorized }) {
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  function requestClose() {
    if (!isDeleting) onClose()
  }

  async function handleDelete() {
    setError('')
    setIsDeleting(true)
    try {
      await deleteUsuario(token, usuario.id)
      onDeleted('Usuario eliminado correctamente.')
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
    <Modal title="Eliminar usuario" titleId="usuario-delete-title" onClose={requestClose}>
      <div className="modal-form">
        <p className="modal-text">
          ¿Seguro que quieres eliminar a <strong>{usuario.nombre} {usuario.apellido}</strong>? Ya no podrá iniciar sesión en la agenda.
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
              'Eliminar usuario'
            )}
          </button>
        </div>
      </div>
    </Modal>
  )
}
