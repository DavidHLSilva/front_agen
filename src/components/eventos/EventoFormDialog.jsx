import { useEffect, useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { listColoniasCatalogo } from '../../services/catalogos.js'
import { createEvento, updateEvento } from '../../services/eventos.js'
import { formatError } from '../../utils/session.js'
import EventLocationMap from './EventLocationMap.jsx'

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const CDMX_CENTER = [19.441707160588223, -99.13229154357585]

function toDateTimeInput(value) {
  if (!value) return ''
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/.exec(value)
  return match?.[1] ?? ''
}

function validate(values, image) {
  const errors = {}
  if (!values.titulo.trim()) errors.titulo = 'Escribe el título del evento.'
  if (values.titulo.trim().length > 250) errors.titulo = 'Máximo 250 caracteres.'
  if (values.subtitulo.trim().length > 250) errors.subtitulo = 'Máximo 250 caracteres.'
  if (!values.descripcion.trim()) errors.descripcion = 'Escribe la descripción.'
  if (!values.fecha_inicio) errors.fecha_inicio = 'Indica la fecha y hora de inicio.'
  if (values.fecha_fin && values.fecha_fin < values.fecha_inicio) {
    errors.fecha_fin = 'Debe ser igual o posterior al inicio.'
  }
  if (!values.recinto.trim()) errors.recinto = 'Escribe el recinto.'
  if (values.recinto.trim().length > 250) errors.recinto = 'Máximo 250 caracteres.'
  if (!values.id_colonia) errors.id_colonia = 'Selecciona una colonia.'
  if (values.costo === '' || Number(values.costo) < 0) errors.costo = 'Escribe un costo igual o mayor a 0.'
  if (values.latitud && (Number(values.latitud) < -90 || Number(values.latitud) > 90)) {
    errors.latitud = 'Debe estar entre -90 y 90.'
  }
  if (values.longitud && (Number(values.longitud) < -180 || Number(values.longitud) > 180)) {
    errors.longitud = 'Debe estar entre -180 y 180.'
  }
  if (Boolean(values.latitud) !== Boolean(values.longitud)) {
    errors.latitud = 'Indica latitud y longitud juntas.'
    errors.longitud = 'Indica latitud y longitud juntas.'
  }
  if (values.categorias.length === 0) errors.categorias = 'Selecciona al menos una categoría.'
  if (image && !IMAGE_TYPES.includes(image.type)) errors.imagen = 'Usa una imagen PNG, JPG o WebP.'
  else if (image && image.size > MAX_IMAGE_SIZE) errors.imagen = 'La imagen no puede superar 5 MB.'
  return errors
}

function Field({ id, label, error, children, className = '' }) {
  return (
    <div className={`form-field ${className}`.trim()}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export default function EventoFormDialog({
  categorias,
  evento,
  token,
  onClose,
  onSaved,
  onUnauthorized,
}) {
  const isEditing = Boolean(evento)
  const hasSavedLocation = evento?.latitud !== null && evento?.latitud !== undefined
    && evento?.longitud !== null && evento?.longitud !== undefined
  const [values, setValues] = useState({
    titulo: evento?.titulo ?? '',
    subtitulo: evento?.subtitulo ?? '',
    descripcion: evento?.descripcion ?? '',
    fecha_inicio: toDateTimeInput(evento?.fecha_inicio),
    fecha_fin: toDateTimeInput(evento?.fecha_fin),
    recinto: evento?.recinto ?? '',
    id_colonia: evento?.colonia?.id ? String(evento.colonia.id) : '',
    costo: evento?.costo ?? '0',
    latitud: hasSavedLocation ? String(evento.latitud) : String(CDMX_CENTER[0]),
    longitud: hasSavedLocation ? String(evento.longitud) : String(CDMX_CENTER[1]),
    categorias: evento?.categorias?.map((item) => item.id) ?? [],
  })
  const [coloniaSearch, setColoniaSearch] = useState(evento?.colonia?.colonia ?? '')
  const [colonias, setColonias] = useState(evento?.colonia ? [evento.colonia] : [])
  const [isLoadingColonias, setIsLoadingColonias] = useState(false)
  const [image, setImage] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const search = coloniaSearch.trim()
    if (search.length < 2) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      setIsLoadingColonias(true)
      listColoniasCatalogo({ token, search, signal: controller.signal })
        .then((payload) => {
          if (!Array.isArray(payload?.data)) throw new Error('No se pudo cargar el catálogo de colonias.')
          setColonias(payload.data)
          setIsLoadingColonias(false)
        })
        .catch((error) => {
          if (error.name === 'AbortError') return
          if (error.status === 401) {
            onUnauthorized()
            return
          }
          setFormError(formatError(error))
          setIsLoadingColonias(false)
        })
    }, 300)
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [coloniaSearch, token, onUnauthorized])

  function input(name) {
    return {
      'aria-describedby': errors[name] ? `evento-${name}-error` : undefined,
      'aria-invalid': Boolean(errors[name]),
      id: `evento-${name}`,
      name,
      onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
      value: values[name],
    }
  }

  function selectColonia(colonia) {
    setValues((current) => ({ ...current, id_colonia: String(colonia.id) }))
    setColoniaSearch(`${colonia.colonia}, ${colonia.alc}`)
    setColonias([])
  }

  function toggleCategoria(id) {
    setValues((current) => ({
      ...current,
      categorias: current.categorias.includes(id)
        ? current.categorias.filter((item) => item !== id)
        : [...current.categorias, id],
    }))
  }

  function setMapPosition([latitud, longitud]) {
    setValues((current) => ({
      ...current,
      latitud: Number(latitud).toFixed(8),
      longitud: Number(longitud).toFixed(8),
    }))
    setErrors((current) => ({ ...current, latitud: undefined, longitud: undefined }))
  }

  const latitude = Number(values.latitud)
  const longitude = Number(values.longitud)
  const mapPosition = Number.isFinite(latitude) && Number.isFinite(longitude)
    ? [latitude, longitude]
    : CDMX_CENTER

  function requestClose() {
    if (!isSubmitting) onClose()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values, image)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return

    const payload = {
      titulo: values.titulo.trim(),
      subtitulo: values.subtitulo.trim(),
      descripcion: values.descripcion.trim(),
      fecha_inicio: values.fecha_inicio,
      fecha_fin: values.fecha_fin,
      recinto: values.recinto.trim(),
      id_colonia: Number(values.id_colonia),
      costo: values.costo,
      latitud: values.latitud,
      longitud: values.longitud,
      categorias: values.categorias.map(Number),
    }

    for (const field of ['subtitulo', 'fecha_fin', 'latitud', 'longitud']) {
      if (!payload[field]) {
        if (isEditing) payload[field] = null
        else delete payload[field]
      }
    }

    setIsSubmitting(true)
    try {
      if (isEditing) {
        await updateEvento(token, evento.id, payload, { image, removeImage })
      } else {
        await createEvento(token, payload, image)
      }
      onSaved(isEditing ? 'Evento actualizado correctamente.' : 'Evento creado correctamente.')
    } catch (submitError) {
      if (submitError.status === 401) {
        onUnauthorized()
        return
      }
      setFormError(formatError(submitError))
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      className="event-modal"
      title={isEditing ? 'Editar evento' : 'Nuevo evento'}
      titleId="evento-form-title"
      onClose={requestClose}
    >
      <form className="modal-form event-form" onSubmit={handleSubmit} noValidate>
        <Field error={errors.titulo} id="evento-titulo" label="Título">
          <div className="input-wrap">
            <input {...input('titulo')} autoFocus maxLength={250} type="text" />
          </div>
        </Field>

        <Field error={errors.subtitulo} id="evento-subtitulo" label="Subtítulo (opcional)">
          <div className="input-wrap">
            <input {...input('subtitulo')} maxLength={250} type="text" />
          </div>
        </Field>

        <Field error={errors.descripcion} id="evento-descripcion" label="Descripción">
          <textarea {...input('descripcion')} className="event-textarea" rows="4" />
        </Field>

        <div className="event-form-row">
          <Field error={errors.fecha_inicio} id="evento-fecha_inicio" label="Inicio">
            <input {...input('fecha_inicio')} className="form-control" type="datetime-local" />
          </Field>
          <Field error={errors.fecha_fin} id="evento-fecha_fin" label="Fin (opcional)">
            <input {...input('fecha_fin')} className="form-control" type="datetime-local" />
          </Field>
        </div>

        <Field error={errors.recinto} id="evento-recinto" label="Recinto">
          <div className="input-wrap">
            <input {...input('recinto')} maxLength={250} type="text" />
          </div>
        </Field>

        <Field error={errors.id_colonia} id="evento-colonia-search" label="Colonia">
          <div className="colonia-picker">
            <div className="input-wrap">
              <input
                aria-invalid={Boolean(errors.id_colonia)}
                aria-describedby={errors.id_colonia ? 'evento-colonia-search-error' : undefined}
                autoComplete="off"
                id="evento-colonia-search"
                onChange={(event) => {
                  setColoniaSearch(event.target.value)
                  setValues((current) => ({ ...current, id_colonia: '' }))
                }}
                placeholder="Escribe al menos 2 letras"
                type="search"
                value={coloniaSearch}
              />
            </div>
            {isLoadingColonias && <p className="field-hint">Buscando colonias…</p>}
            {!isLoadingColonias && coloniaSearch.trim().length >= 2 && colonias.length > 0 && (
              <ul className="colonia-options" aria-label="Resultados de colonias">
                {colonias.map((colonia) => (
                  <li key={colonia.id}>
                    <button type="button" onClick={() => selectColonia(colonia)}>
                      <strong>{colonia.colonia}</strong>
                      <span>{colonia.alc}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Field>

        <Field error={errors.costo} id="evento-costo" label="Costo (MXN)">
          <div className="input-wrap">
            <input {...input('costo')} min="0" step="0.01" type="number" />
          </div>
        </Field>

        <section className="event-location" aria-labelledby="evento-ubicacion-title">
          <h3 id="evento-ubicacion-title">Ubicación</h3>
          <EventLocationMap onPositionChange={setMapPosition} position={mapPosition} />
          <div className="event-form-row">
          <Field error={errors.latitud} id="evento-latitud" label="Latitud">
            <div className="input-wrap">
              <input {...input('latitud')} max="90" min="-90" step="any" type="number" />
            </div>
          </Field>
          <Field error={errors.longitud} id="evento-longitud" label="Longitud">
            <div className="input-wrap">
              <input {...input('longitud')} max="180" min="-180" step="any" type="number" />
            </div>
          </Field>
          </div>
          <p className="field-hint">
            Si el mapa no está disponible, puedes introducir ambas coordenadas manualmente.
          </p>
        </section>

        <fieldset className="category-fieldset">
          <legend>Categorías</legend>
          <div className="category-options">
            {categorias.map((categoria) => (
              <label key={categoria.id}>
                <input
                  checked={values.categorias.includes(categoria.id)}
                  onChange={() => toggleCategoria(categoria.id)}
                  type="checkbox"
                />
                <span>{categoria.categoria}</span>
              </label>
            ))}
          </div>
          {errors.categorias && <p className="field-error">{errors.categorias}</p>}
        </fieldset>

        <Field error={errors.imagen} id="evento-imagen" label="Imagen (opcional)">
          <input
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            id="evento-imagen"
            onChange={(event) => {
              setImage(event.target.files?.[0] ?? null)
              setRemoveImage(false)
            }}
            type="file"
          />
          {image && <p className="field-hint">{image.name}</p>}
          {isEditing && evento.img_url && !image && (
            <label className="remove-image">
              <input
                checked={removeImage}
                onChange={(event) => setRemoveImage(event.target.checked)}
                type="checkbox"
              />
              Retirar la imagen actual
            </label>
          )}
        </Field>

        {formError && (
          <p className="form-alert" role="alert">
            <AlertIcon />
            <span>{formError}</span>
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
              isEditing ? 'Guardar cambios' : 'Crear evento'
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
