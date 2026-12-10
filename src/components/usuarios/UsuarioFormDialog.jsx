import { useState } from 'react'
import Modal from '../Modal.jsx'
import { AlertIcon } from '../icons.jsx'
import { createUsuario, updateUsuario } from '../../services/usuarios.js'
import { formatError } from '../../utils/session.js'

const NAME_MAX = 250
const EMAIL_MAX = 255
const PASSWORD_MIN = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values, isEditing) {
  const errors = {}
  if (!values.nombre) errors.nombre = 'Escribe el nombre.'
  else if (values.nombre.length > NAME_MAX) errors.nombre = `Máximo ${NAME_MAX} caracteres.`
  if (!values.apellido) errors.apellido = 'Escribe el apellido.'
  else if (values.apellido.length > NAME_MAX) errors.apellido = `Máximo ${NAME_MAX} caracteres.`
  if (!values.correo) errors.correo = 'Escribe el correo electrónico.'
  else if (!EMAIL_PATTERN.test(values.correo) || values.correo.length > EMAIL_MAX) {
    errors.correo = 'Escribe un correo válido.'
  }
  if (!isEditing && !values.contrasenia) errors.contrasenia = 'Escribe una contraseña.'
  else if (values.contrasenia && values.contrasenia.length < PASSWORD_MIN) {
    errors.contrasenia = `Mínimo ${PASSWORD_MIN} caracteres.`
  }
  return errors
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export default function UsuarioFormDialog({
  usuario,
  currentUserId,
  token,
  onClose,
  onSaved,
  onUnauthorized,
}) {
  const isEditing = Boolean(usuario)
  const isSelf = isEditing && usuario.id === currentUserId
  const [values, setValues] = useState({
    nombre: usuario?.nombre ?? '',
    apellido: usuario?.apellido ?? '',
    correo: usuario?.correo ?? '',
    contrasenia: '',
    tipo: usuario?.tipo ?? 'user',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function requestClose() {
    if (!isSubmitting) onClose()
  }

  function setValue(name) {
    return (event) => setValues((current) => ({ ...current, [name]: event.target.value }))
  }

  function inputProps(name) {
    return {
      'aria-describedby': errors[name] ? `usuario-${name}-error` : undefined,
      'aria-invalid': Boolean(errors[name]),
      id: `usuario-${name}`,
      name,
      onChange: setValue(name),
      value: values[name],
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const payload = {
      nombre: values.nombre.trim(),
      apellido: values.apellido.trim(),
      correo: values.correo.trim(),
      contrasenia: values.contrasenia,
      tipo: values.tipo,
    }
    const found = validate(payload, isEditing)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return

    if (!payload.contrasenia) delete payload.contrasenia
    if (isSelf) delete payload.tipo

    setIsSubmitting(true)
    try {
      if (isEditing) {
        await updateUsuario(token, usuario.id, payload)
      } else {
        await createUsuario(token, payload)
      }
      onSaved(isEditing ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.')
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
      title={isEditing ? 'Editar usuario' : 'Nuevo usuario'}
      titleId="usuario-form-title"
      onClose={requestClose}
    >
      <form className="modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <Field error={errors.nombre} id="usuario-nombre" label="Nombre">
            <div className="input-wrap">
              <input
                {...inputProps('nombre')}
                autoComplete="off"
                autoFocus
                maxLength={NAME_MAX}
                type="text"
              />
            </div>
          </Field>
          <Field error={errors.apellido} id="usuario-apellido" label="Apellido">
            <div className="input-wrap">
              <input {...inputProps('apellido')} autoComplete="off" maxLength={NAME_MAX} type="text" />
            </div>
          </Field>
        </div>

        <Field error={errors.correo} id="usuario-correo" label="Correo electrónico">
          <div className="input-wrap">
            <input
              {...inputProps('correo')}
              autoComplete="off"
              inputMode="email"
              maxLength={EMAIL_MAX}
              type="email"
            />
          </div>
        </Field>

        <Field
          error={errors.contrasenia}
          hint={isEditing ? 'Déjala vacía para conservar la actual.' : `Mínimo ${PASSWORD_MIN} caracteres.`}
          id="usuario-contrasenia"
          label={isEditing ? 'Nueva contraseña' : 'Contraseña'}
        >
          <div className="input-wrap">
            <input {...inputProps('contrasenia')} autoComplete="new-password" type="password" />
          </div>
        </Field>

        <Field
          hint={isSelf ? 'No puedes cambiar el tipo de tu propia cuenta.' : undefined}
          id="usuario-tipo"
          label="Tipo de usuario"
        >
          <div className="input-wrap">
            <select {...inputProps('tipo')} disabled={isSelf}>
              <option value="user">Usuario</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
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
              isEditing ? 'Guardar cambios' : 'Crear usuario'
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
