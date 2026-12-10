import { useEffect, useState } from 'react'
import {
  AlertIcon,
  BackIcon,
  CheckIcon,
  EditIcon,
  PlusIcon,
  PeopleIcon,
  SearchIcon,
  TrashIcon,
} from '../icons.jsx'
import { listUsuarios } from '../../services/usuarios.js'
import { formatError } from '../../utils/session.js'
import UsuarioFormDialog from './UsuarioFormDialog.jsx'
import DeleteUsuarioDialog from './DeleteUsuarioDialog.jsx'
import '../categorias/Categorias.css'
import './Usuarios.css'

const PER_PAGE = 10

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function UsuariosManager({ token, currentUserId, onBack, onUnauthorized }) {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: null })
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')

  const requestKey = `${search}|${page}|${reloadKey}`
  const isLoading = result.key !== requestKey
  const usuarios = result.data ?? []
  const total = result.meta?.total ?? usuarios.length
  const perPage = result.meta?.per_page ?? PER_PAGE
  const lastPage = Math.max(result.meta?.last_page ?? Math.ceil(total / perPage), 1)

  useEffect(() => {
    const controller = new AbortController()
    listUsuarios({ token, search, page, perPage: PER_PAGE, signal: controller.signal })
      .then((payload) => {
        if (!Array.isArray(payload?.data)) {
          throw new Error('La API devolvió una lista de usuarios no válida.')
        }
        setResult({ key: requestKey, data: payload.data, meta: payload.meta })
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        if (error.status === 401) {
          onUnauthorized()
          return
        }
        setResult({ key: requestKey, error: formatError(error) })
      })

    return () => controller.abort()
  }, [token, search, page, requestKey, onUnauthorized])

  function handleSearch(event) {
    event.preventDefault()
    setNotice('')
    setPage(1)
    setSearch(searchInput.trim())
  }

  function clearSearch() {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  function openDialog(type, usuario = null) {
    setNotice('')
    setDialog({ type, usuario })
  }

  function handleSaved(message) {
    setDialog(null)
    setNotice(message)
    setReloadKey((key) => key + 1)
  }

  function handleDeleted(message) {
    setDialog(null)
    setNotice(message)
    if (usuarios.length === 1 && page > 1) {
      setPage(page - 1)
    } else {
      setReloadKey((key) => key + 1)
    }
  }

  return (
    <div className="cat-manager">
      <div className="cat-toolbar">
        <button className="button button--secondary cat-back" onClick={onBack} type="button">
          <BackIcon />
          Volver al resumen
        </button>
        <button className="button button--primary cat-new" onClick={() => openDialog('create')} type="button">
          <PlusIcon />
          Nuevo usuario
        </button>
      </div>

      <form className="cat-search" onSubmit={handleSearch} role="search">
        <label htmlFor="usuario-buscar">Buscar usuario</label>
        <div className="cat-search-row">
          <div className="input-wrap">
            <SearchIcon />
            <input
              id="usuario-buscar"
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Nombre, apellido o correo"
              type="search"
              value={searchInput}
            />
          </div>
          <button className="button button--primary" type="submit">Buscar</button>
          {search && (
            <button className="button button--secondary" onClick={clearSearch} type="button">
              Limpiar
            </button>
          )}
        </div>
      </form>

      <div aria-live="polite">
        {notice && (
          <p className="cat-notice" role="status">
            <CheckIcon />
            <span>{notice}</span>
          </p>
        )}
      </div>

      {isLoading && (
        <p className="cat-state" role="status">
          <span className="spinner spinner--brand" aria-hidden="true" />
          Cargando usuarios…
        </p>
      )}

      {!isLoading && result.error && (
        <div className="cat-state cat-state--error" role="alert">
          <p>
            <AlertIcon />
            <span>{result.error}</span>
          </p>
          <button
            className="button button--secondary"
            onClick={() => setReloadKey((key) => key + 1)}
            type="button"
          >
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !result.error && usuarios.length === 0 && (
        <div className="cat-state">
          <PeopleIcon />
          <p>
            {search
              ? `No hay usuarios que coincidan con “${search}”.`
              : 'Todavía no hay usuarios registrados.'}
          </p>
        </div>
      )}

      {!isLoading && !result.error && usuarios.length > 0 && (
        <>
          <ul className="cat-list" aria-label="Usuarios">
            {usuarios.map((item) => (
              <li className="cat-item" key={item.id}>
                <span className="cat-item-icon" aria-hidden="true"><PeopleIcon /></span>
                <div className="cat-item-copy">
                  <h3>{item.nombre} {item.apellido}</h3>
                  <p>{item.correo}</p>
                  <p>
                    <span className={`user-badge user-badge--${item.tipo}`}>{item.tipo === 'admin' ? 'Administrador' : 'Usuario'}</span>
                    {formatDate(item.created_at) && <> · Alta el {formatDate(item.created_at)}</>}
                  </p>
                </div>
                <div className="cat-item-actions">
                  <button
                    aria-label={`Editar usuario ${item.nombre} ${item.apellido}`}
                    className="button button--secondary"
                    onClick={() => openDialog('edit', item)}
                    type="button"
                  >
                    <EditIcon />
                    Editar
                  </button>
                  {item.id !== currentUserId && (
                    <button
                      aria-label={`Eliminar usuario ${item.nombre} ${item.apellido}`}
                      className="button button--danger-outline"
                      onClick={() => openDialog('delete', item)}
                      type="button"
                    >
                      <TrashIcon />
                      Eliminar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <nav aria-label="Paginación de usuarios" className="cat-pagination">
            <button
              className="button button--secondary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              type="button"
            >
              Anterior
            </button>
            <span>Página {page} de {lastPage} · {total} {total === 1 ? 'usuario' : 'usuarios'}</span>
            <button
              className="button button--secondary"
              disabled={page >= lastPage}
              onClick={() => setPage(page + 1)}
              type="button"
            >
              Siguiente
            </button>
          </nav>
        </>
      )}

      {dialog?.type === 'delete' ? (
        <DeleteUsuarioDialog
          usuario={dialog.usuario}
          onClose={() => setDialog(null)}
          onDeleted={handleDeleted}
          onUnauthorized={onUnauthorized}
          token={token}
        />
      ) : dialog ? (
        <UsuarioFormDialog
          currentUserId={currentUserId}
          usuario={dialog.usuario}
          onClose={() => setDialog(null)}
          onSaved={handleSaved}
          onUnauthorized={onUnauthorized}
          token={token}
        />
      ) : null}
    </div>
  )
}
