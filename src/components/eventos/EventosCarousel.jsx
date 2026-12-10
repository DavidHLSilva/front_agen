import { useEffect, useState } from 'react'
import { AlertIcon, CalendarIcon } from '../icons.jsx'
import { listEventos } from '../../services/eventos.js'
import { formatError } from '../../utils/session.js'
import './EventosCarousel.css'

function formatCost(value) {
  const cost = Number(value)
  if (!Number.isFinite(cost) || cost === 0) return 'Entrada gratuita'
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cost)
}

function EventCard({ evento, featured, position, total, onImageClick }) {
  const hasLocation = evento.latitud !== null
    && evento.longitud !== null
    && Number.isFinite(Number(evento.latitud))
    && Number.isFinite(Number(evento.longitud))
  const mapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${evento.latitud},${evento.longitud}`)}`
    : null
  const sede = evento.colonia
    ? `${evento.recinto} · ${evento.colonia.colonia}`
    : evento.recinto

  return (
    <article
      aria-label={`${position} de ${total}: ${evento.titulo}`}
      aria-roledescription="elemento del carrusel"
      className={`agenda-note event-carousel-card${featured ? ' agenda-note--featured' : ''}`}
    >
      <div className="event-carousel-image">
        {evento.img_url ? (
          <button
            aria-label={`Ver imagen completa de ${evento.titulo}`}
            className="event-carousel-image-button"
            onClick={() => onImageClick(evento)}
            type="button"
          >
            <img alt={`Imagen de ${evento.titulo}`} src={evento.img_url} />
          </button>
        ) : (
          <CalendarIcon />
        )}
      </div>
      <div className="event-carousel-copy">
        <h3>{evento.titulo}</h3>
        <strong className="event-carousel-cost">{formatCost(evento.costo)}</strong>
        <ul className="event-carousel-categories" aria-label="Categorías">
          {evento.categorias?.map((categoria) => (
            <li key={categoria.id}>{categoria.categoria}</li>
          ))}
        </ul>
        {mapsUrl ? (
          <a
            aria-label={`Abrir ${sede} en Google Maps`}
            href={mapsUrl}
            rel="noreferrer"
            target="_blank"
          >
            {sede} ↗
          </a>
        ) : (
          <span>{sede}</span>
        )}
      </div>
    </article>
  )
}

export default function EventosCarousel({ token, onUnauthorized, reloadKey = 0 }) {
  const [state, setState] = useState({ loading: true, eventos: [] })
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedImage, setSelectedImage] = useState(null)

  useEffect(() => {
    if (!selectedImage) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelectedImage(null)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedImage])

  useEffect(() => {
    const controller = new AbortController()
    async function loadEvents() {
      const eventos = []
      let page = 1
      let total

      do {
        const payload = await listEventos({
          token,
          page,
          perPage: 100,
          signal: controller.signal,
        })
        if (!Array.isArray(payload?.data) || typeof payload?.meta?.total !== 'number') {
          throw new Error('La API devolvió una lista de eventos no válida.')
        }
        eventos.push(...payload.data)
        total = payload.meta.total
        page += 1
      } while (eventos.length < total && eventos.length > 0)

      setState({ loading: false, eventos })
      setActiveIndex(0)
    }

    loadEvents()
      .catch((error) => {
        if (error.name === 'AbortError') return
        if (error.status === 401) {
          onUnauthorized()
          return
        }
        setState({ loading: false, eventos: [], error: formatError(error) })
      })
    return () => controller.abort()
  }, [token, onUnauthorized, reloadKey])

  if (state.loading) {
    return (
      <div className="event-carousel event-carousel--state" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span>Cargando eventos…</span>
      </div>
    )
  }

  if (state.error) {
    return (
      <div className="event-carousel event-carousel--state" role="alert">
        <AlertIcon />
        <span>{state.error}</span>
      </div>
    )
  }

  if (state.eventos.length === 0) {
    return (
      <div className="event-carousel event-carousel--state">
        <CalendarIcon />
        <strong>Todavía no hay eventos</strong>
        <span>Crea uno desde tu agenda para verlo aquí.</span>
      </div>
    )
  }

  const visibleEventos = Array.from({ length: 3 }, (_, index) => (
    state.eventos[(activeIndex + index) % state.eventos.length]
  ))

  function move(direction) {
    setActiveIndex((current) => (
      (current + direction + state.eventos.length) % state.eventos.length
    ))
  }

  return (
    <div aria-label="Carrusel de eventos" aria-roledescription="carrusel" className="event-carousel">
      <div className="event-carousel-track" key={activeIndex} aria-live="polite">
        {visibleEventos.map((evento, index) => (
          <EventCard
            key={`${evento.id}-${index}`}
            evento={evento}
            featured={index === 1}
            position={(activeIndex + index) % state.eventos.length + 1}
            total={state.eventos.length}
            onImageClick={setSelectedImage}
          />
        ))}
      </div>

      {state.eventos.length > 1 && (
        <div className="event-carousel-controls">
          <button aria-label="Eventos anteriores" onClick={() => move(-1)} type="button">←</button>
          <span>{activeIndex + 1} / {state.eventos.length}</span>
          <button aria-label="Eventos siguientes" onClick={() => move(1)} type="button">→</button>
        </div>
      )}

      {selectedImage && (
        <div
          aria-label={`Imagen completa de ${selectedImage.titulo}`}
          aria-modal="true"
          className="event-image-lightbox"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedImage(null)
          }}
          role="dialog"
        >
          <button
            aria-label="Cerrar imagen completa"
            autoFocus
            onClick={() => setSelectedImage(null)}
            type="button"
          >
            ×
          </button>
          <figure>
            <img alt={`Imagen completa de ${selectedImage.titulo}`} src={selectedImage.img_url} />
            <figcaption>{selectedImage.titulo}</figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}
