import { useEffect, useState } from 'react'
import {
  AlertIcon,
  BackIcon,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../icons.jsx'
import { listCategoriasCatalogo } from '../../services/catalogos.js'
import { listEventos } from '../../services/eventos.js'
import { formatError } from '../../utils/session.js'
import EventoFormDialog from './EventoFormDialog.jsx'
import DeleteEventoDialog from './DeleteEventoDialog.jsx'
import '../categorias/Categorias.css'
import './Eventos.css'

const PER_PAGE = 8

function formatDate(value, includeTime = true) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

function formatCost(value) {
  const cost = Number(value)
  if (!Number.isFinite(cost) || cost === 0) return 'Entrada gratuita'
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cost)
}

export default function EventosManager({ token, onBack, onUnauthorized, onChanged }) {
  const [filters, setFilters] = useState({ search: '', categoria: '', fechaDesde: '' })
  const [draftFilters, setDraftFilters] = useState(filters)
  const [categorias, setCategorias] = useState([])
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: null })
  const [catalogError, setCatalogError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')

  const requestKey = `${filters.search}|${filters.categoria}|${filters.fechaDesde}|${page}|${reloadKey}`
  const isLoading = result.key !== requestKey
  const eventos = result.data ?? []
  const total = result.meta?.total ?? eventos.length
  const perPage = result.meta?.per_page ?? PER_PAGE
  const lastPage = Math.max(result.meta?.last_page ?? Math.ceil(total / perPage), 1)

  useEffect(() => {
    const controller = new AbortController()
    listCategoriasCatalogo({ token, signal: controller.signal })
      .then((payload) => {
        if (!Array.isArray(payload?.data)) throw new Error('No se pudo cargar el catálogo de categorías.')
        setCategorias(payload.data)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        if (error.status === 401) {
          onUnauthorized()
          return
        }
        setCatalogError(formatError(error))
      })
    return () => controller.abort()
  }, [token, onUnauthorized])

  useEffect(() => {
    const controller = new AbortController()
    listEventos({
      token,
      search: filters.search,
      categoria: filters.categoria,
      fechaDesde: filters.fechaDesde,
      page,
      perPage: PER_PAGE,
      signal: controller.signal,
    })
      .then((payload) => {
        if (!Array.isArray(payload?.data)) throw new Error('La API devolvió una lista de eventos no válida.')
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
  }, [token, filters.search, filters.categoria, filters.fechaDesde, page, requestKey, onUnauthorized])

  function applyFilters(event) {
    event.preventDefault()
    setNotice('')
    setPage(1)
    setFilters({
      search: draftFilters.search.trim(),
      categoria: draftFilters.categoria,
      fechaDesde: draftFilters.fechaDesde,
    })
  }

  function clearFilters() {
    const empty = { search: '', categoria: '', fechaDesde: '' }
    setDraftFilters(empty)
    setFilters(empty)
    setPage(1)
  }

  function handleSaved(message) {
    setDialog(null)
    setNotice(message)
    setReloadKey((key) => key + 1)
    onChanged?.()
  }

  function handleDeleted(message) {
    setDialog(null)
    setNotice(message)
    if (eventos.length === 1 && page > 1) setPage(page - 1)
    else setReloadKey((key) => key + 1)
    onChanged?.()
  }

  const hasFilters = Boolean(filters.search || filters.categoria || filters.fechaDesde)

  return (
    <div className="cat-manager event-manager">
      <div className="cat-toolbar">
        <button className="button button--secondary cat-back" onClick={onBack} type="button">
          <BackIcon />
          Volver al resumen
        </button>
        <button
          className="button button--primary cat-new"
          disabled={categorias.length === 0}
          onClick={() => {
            setNotice('')
            setDialog({ type: 'create' })
          }}
          type="button"
        >
          <PlusIcon />
          Nuevo evento
        </button>
      </div>

      <form className="cat-search event-filters" onSubmit={applyFilters} role="search">
        <div className="form-field event-filter-search">
          <label htmlFor="evento-buscar">Buscar evento</label>
          <div className="input-wrap">
            <SearchIcon />
            <input
              id="evento-buscar"
              onChange={(event) => setDraftFilters((current) => ({ ...current, search: event.target.value }))}
              placeholder="Título, descripción o recinto"
              type="search"
              value={draftFilters.search}
            />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="evento-categoria-filtro">Categoría</label>
          <select
            className="form-control"
            id="evento-categoria-filtro"
            onChange={(event) => setDraftFilters((current) => ({ ...current, categoria: event.target.value }))}
            value={draftFilters.categoria}
          >
            <option value="">Todas</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>{categoria.categoria}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="evento-fecha-filtro">Desde</label>
          <input
            className="form-control"
            id="evento-fecha-filtro"
            onChange={(event) => setDraftFilters((current) => ({ ...current, fechaDesde: event.target.value }))}
            type="date"
            value={draftFilters.fechaDesde}
          />
        </div>
        <div className="event-filter-actions">
          <button className="button button--primary" type="submit">Buscar</button>
          {hasFilters && (
            <button className="button button--secondary" onClick={clearFilters} type="button">
              Limpiar
            </button>
          )}
        </div>
      </form>

      {catalogError && (
        <div className="cat-state cat-state--error" role="alert">
          <p><AlertIcon /><span>{catalogError}</span></p>
          <p>No podrás crear eventos hasta cargar las categorías.</p>
        </div>
      )}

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
          Cargando eventos…
        </p>
      )}

      {!isLoading && result.error && (
        <div className="cat-state cat-state--error" role="alert">
          <p><AlertIcon /><span>{result.error}</span></p>
          <button className="button button--secondary" onClick={() => setReloadKey((key) => key + 1)} type="button">
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !result.error && eventos.length === 0 && (
        <div className="cat-state">
          <CalendarIcon />
          <p>
            {hasFilters
              ? 'No hay eventos que coincidan con los filtros.'
              : 'Todavía no hay eventos. Crea el primero para comenzar tu agenda cultural.'}
          </p>
        </div>
      )}

      {!isLoading && !result.error && eventos.length > 0 && (
        <>
          <ul className="event-list" aria-label="Eventos">
            {eventos.map((evento) => (
              <li className="event-card" key={evento.id}>
                <div className="event-card-visual">
                  {evento.img_url ? (
                    <img alt="" src={evento.img_url} />
                  ) : (
                    <CalendarIcon />
                  )}
                </div>
                <div className="event-card-copy">
                  <div className="event-heading">
                    <div>
                      <p className="event-date">{formatDate(evento.fecha_inicio)}</p>
                      <h3>{evento.titulo}</h3>
                      {evento.subtitulo && <p className="event-subtitle">{evento.subtitulo}</p>}
                    </div>
                    <span className="event-cost">{formatCost(evento.costo)}</span>
                  </div>
                  <p className="event-description">{evento.descripcion}</p>
                  <p className="event-place">
                    <strong>{evento.recinto}</strong>
                    {evento.colonia && ` · ${evento.colonia.colonia}, ${evento.colonia.alc}`}
                  </p>
                  {evento.categorias.length > 0 && (
                    <ul className="event-categories" aria-label="Categorías del evento">
                      {evento.categorias.map((categoria) => (
                        <li key={categoria.id}>{categoria.categoria}</li>
                      ))}
                    </ul>
                  )}
                  <div className="cat-item-actions">
                    <button
                      aria-label={`Editar evento ${evento.titulo}`}
                      className="button button--secondary"
                      onClick={() => {
                        setNotice('')
                        setDialog({ type: 'edit', evento })
                      }}
                      type="button"
                    >
                      <EditIcon />
                      Editar
                    </button>
                    <button
                      aria-label={`Eliminar evento ${evento.titulo}`}
                      className="button button--danger-outline"
                      onClick={() => {
                        setNotice('')
                        setDialog({ type: 'delete', evento })
                      }}
                      type="button"
                    >
                      <TrashIcon />
                      Eliminar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <nav aria-label="Paginación de eventos" className="cat-pagination">
            <button className="button button--secondary" disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">
              Anterior
            </button>
            <span>Página {page} de {lastPage} · {total} {total === 1 ? 'evento' : 'eventos'}</span>
            <button className="button button--secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)} type="button">
              Siguiente
            </button>
          </nav>
        </>
      )}

      {dialog?.type === 'delete' ? (
        <DeleteEventoDialog
          evento={dialog.evento}
          onClose={() => setDialog(null)}
          onDeleted={handleDeleted}
          onUnauthorized={onUnauthorized}
          token={token}
        />
      ) : dialog ? (
        <EventoFormDialog
          categorias={categorias}
          evento={dialog.evento}
          onClose={() => setDialog(null)}
          onSaved={handleSaved}
          onUnauthorized={onUnauthorized}
          token={token}
        />
      ) : null}
    </div>
  )
}
