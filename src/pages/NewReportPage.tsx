import { ArrowLeft, Camera, CheckCircle2, CircleAlert, MapPin, Phone, Send, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { createReport, type Severity } from '../api'
import '../styles/new-report.css'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024

const severityOptions: Array<{ value: Severity; label: string }> = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
]

const severityLabels: Record<Severity, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
}

function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function parseApiErrors(cause: unknown): string[] {
  const raw = cause instanceof Error && cause.message.trim()
    ? cause.message.trim()
    : 'No se pudo registrar el reporte. Intenta de nuevo.'

  if (raw === 'File too large') {
    return ['File too large: la fotografía supera el límite máximo de 5 MB.']
  }

  const parts = raw
    .split(' · ')
    .map((item) => item.trim())
    .filter(Boolean)

  return parts.length > 0 ? parts : [raw]
}

export function NewReportPage() {
  const navigate = useNavigate()
  const mountedRef = useRef(true)
  const submittingLockRef = useRef(false)
  const redirectTimerRef = useRef<number | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const errorBoxRef = useRef<HTMLDivElement | null>(null)

  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<Severity>('medium')
  const [reporterPhone, setReporterPhone] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [created, setCreated] = useState(false)

  function replacePreviewUrl(nextUrl: string | null) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    previewUrlRef.current = nextUrl
    setPreviewUrl(nextUrl)
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current)
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  function showErrors(nextErrors: string[]) {
    setErrors(nextErrors)
    window.requestAnimationFrame(() => {
      errorBoxRef.current?.focus()
    })
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setErrors([])

    if (!selected) {
      setPhoto(null)
      replacePreviewUrl(null)
      setPhotoError('')
      return
    }

    if (!selected.type.startsWith('image/')) {
      setPhoto(null)
      replacePreviewUrl(null)
      setPhotoError('Selecciona únicamente un archivo de imagen válido (JPG, PNG o WebP).')
      return
    }

    if (selected.size > MAX_PHOTO_BYTES) {
      setPhoto(null)
      replacePreviewUrl(null)
      setPhotoError(
        `La fotografía pesa ${formatFileSize(selected.size)} y supera el máximo permitido de 5 MB. Elige una imagen más ligera.`,
      )
      return
    }

    setPhotoError('')
    setPhoto(selected)
    replacePreviewUrl(URL.createObjectURL(selected))
  }

  function clearSelectedPhoto() {
    setPhoto(null)
    replacePreviewUrl(null)
    setPhotoError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingLockRef.current || submitting || created || photoError) return

    const trimmedAddress = address.trim()
    const trimmedDescription = description.trim()
    const trimmedPhone = reporterPhone.trim()

    if (!trimmedAddress || !trimmedDescription || !trimmedPhone) {
      showErrors(['Completa la dirección, la descripción y el teléfono de contacto.'])
      return
    }

    if (!photo) {
      showErrors(['Selecciona una fotografía válida de la fuga antes de enviar el reporte.'])
      return
    }

    const formData = new FormData()
    formData.set('address', trimmedAddress)
    formData.set('description', trimmedDescription)
    formData.set('severity', severity)
    formData.set('reporterPhone', trimmedPhone)
    formData.set('photo', photo)

    submittingLockRef.current = true
    setErrors([])
    setSubmitting(true)
    try {
      await createReport(formData)
      if (!mountedRef.current) return
      setCreated(true)
      redirectTimerRef.current = window.setTimeout(() => {
        void navigate('/reportes')
      }, 1200)
    } catch (cause) {
      submittingLockRef.current = false
      if (!mountedRef.current) return
      showErrors(parseApiErrors(cause))
    } finally {
      if (mountedRef.current) {
        setSubmitting(false)
      }
    }
  }

  return (
    <section className="page-width page-section" aria-labelledby="new-report-title">
      <div className="page-heading reports-heading">
        <div>
          <h1 id="new-report-title">Nuevo reporte</h1>
          <p>Registra una fuga en la vía pública con fotografía para avisar a la cuadrilla.</p>
        </div>
        <Link className="button button-secondary" to="/reportes">
          <ArrowLeft aria-hidden="true" size={18} /> Volver a reportes
        </Link>
      </div>

      <div className="new-report-layout">
        <div className="new-report-card">
          {created && (
            <div className="form-feedback form-success report-alert" role="status">
              <CheckCircle2 aria-hidden="true" size={18} />
              <div className="report-alert-content">
                Reporte creado correctamente. Redirigiendo a la lista de reportes…{' '}
                <Link to="/reportes">Ver lista ahora</Link>
              </div>
            </div>
          )}

          <form className="form" onSubmit={handleSubmit} aria-busy={submitting} noValidate>
            <label className="field">
              Dirección
              <input
                name="address"
                placeholder="Ej. Av. Universidad 410, esquina con Juárez"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value)
                  if (errors.length) setErrors([])
                }}
                required
                disabled={submitting || created}
              />
            </label>

            <label className="field">
              Descripción de la fuga
              <textarea
                name="description"
                placeholder="Describe dónde brota el agua, referencias cercanas y magnitud observada."
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  if (errors.length) setErrors([])
                }}
                required
                disabled={submitting || created}
              />
            </label>

            <div className="new-report-row">
              <label className="field">
                Severidad
                <select
                  name="severity"
                  value={severity}
                  onChange={(event) => {
                    setSeverity(event.target.value as Severity)
                    if (errors.length) setErrors([])
                  }}
                  disabled={submitting || created}
                >
                  {severityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                Teléfono de contacto
                <input
                  type="tel"
                  name="reporterPhone"
                  autoComplete="tel"
                  placeholder="Ej. 477 123 4567"
                  value={reporterPhone}
                  onChange={(event) => {
                    setReporterPhone(event.target.value)
                    if (errors.length) setErrors([])
                  }}
                  required
                  disabled={submitting || created}
                />
              </label>
            </div>

            <div className="field">
              <label htmlFor="report-photo-input">Fotografía de la fuga</label>
              <div className={`file-input-box${photoError ? ' file-input-box-invalid' : ''}`}>
                <input
                  ref={fileInputRef}
                  id="report-photo-input"
                  type="file"
                  name="photo"
                  accept="image/*"
                  aria-invalid={Boolean(photoError)}
                  aria-describedby="report-photo-hint"
                  onChange={handlePhotoChange}
                  disabled={submitting || created}
                />
                <small id="report-photo-hint">
                  Formatos de imagen admitidos (JPG, PNG, WebP). Tamaño máximo: 5 MB.
                </small>
                {photo && (
                  <div className="file-selected-bar">
                    <span className="file-selected-name" title={photo.name}>
                      {photo.name} ({formatFileSize(photo.size)})
                    </span>
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={clearSelectedPhoto}
                      disabled={submitting || created}
                    >
                      <Trash2 aria-hidden="true" size={15} /> Quitar
                    </button>
                  </div>
                )}
              </div>
              {photoError && (
                <div className="form-feedback form-error report-alert" role="alert">
                  <CircleAlert aria-hidden="true" size={18} />
                  <span className="report-alert-content">{photoError}</span>
                </div>
              )}
            </div>

            {errors.length > 0 && (
              <div
                ref={errorBoxRef}
                className="form-feedback form-error report-alert"
                role="alert"
                tabIndex={-1}
              >
                <CircleAlert aria-hidden="true" size={18} />
                <div className="report-alert-content">
                  {errors.length === 1 ? (
                    errors[0]
                  ) : (
                    <ul className="form-error-list">
                      {errors.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <div className="new-report-actions">
              <Link className="button button-secondary" to="/reportes">
                Cancelar
              </Link>
              <button
                className="button button-primary"
                type="submit"
                disabled={submitting || created || Boolean(photoError)}
              >
                <Send aria-hidden="true" size={17} />
                {submitting ? 'Enviando…' : 'Enviar reporte'}
              </button>
            </div>
          </form>
        </div>

        <aside className="new-report-aside" aria-label="Vista previa del reporte">
          <h2>Vista previa</h2>
          <div className="preview-card">
            <div className="preview-media">
              {previewUrl ? (
                <img
                  className="preview-image"
                  src={previewUrl}
                  alt="Vista previa de la fotografía seleccionada"
                />
              ) : (
                <div className="photo-placeholder">
                  <Camera aria-hidden="true" size={25} />
                  <span>La fotografía aparecerá aquí antes de enviar</span>
                </div>
              )}
            </div>
            <div className="preview-body">
              <div>
                <span className={`tag severity-${severity}`}>
                  Severidad {severityLabels[severity]}
                </span>
              </div>
              <p className="preview-address">
                <MapPin aria-hidden="true" size={17} />
                <span>{address.trim() || 'Dirección pendiente'}</span>
              </p>
              <p className="preview-description">
                {description.trim() || 'Agrega una descripción breve de la fuga reportada.'}
              </p>
              <p className="preview-phone">
                <Phone aria-hidden="true" size={14} />
                <span>{reporterPhone.trim() || 'Teléfono de contacto'}</span>
              </p>
            </div>
          </div>

          <ul className="new-report-tips">
            <li>Verifica en la vista previa que la fuga sea clara y legible.</li>
            <li>Si la foto supera 5 MB, recórtala o elige una captura más ligera.</li>
          </ul>
        </aside>
      </div>
    </section>
  )
}
