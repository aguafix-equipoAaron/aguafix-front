import { ArrowLeft, Camera, CheckCircle2, MapPin, Phone, Send, Trash2 } from 'lucide-react'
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

export function NewReportPage() {
  const navigate = useNavigate()
  const redirectTimerRef = useRef<number | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<Severity>('medium')
  const [reporterPhone, setReporterPhone] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(false)

  function replacePreviewUrl(nextUrl: string | null) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    previewUrlRef.current = nextUrl
    setPreviewUrl(nextUrl)
  }

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current)
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setError('')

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
    if (submitting || created || photoError) return

    const trimmedAddress = address.trim()
    const trimmedDescription = description.trim()
    const trimmedPhone = reporterPhone.trim()

    if (!trimmedAddress || !trimmedDescription || !trimmedPhone) {
      setError('Completa la dirección, la descripción y el teléfono de contacto.')
      return
    }

    if (!photo) {
      setError('Selecciona una fotografía válida de la fuga antes de enviar el reporte.')
      return
    }

    const formData = new FormData()
    formData.set('address', trimmedAddress)
    formData.set('description', trimmedDescription)
    formData.set('severity', severity)
    formData.set('reporterPhone', trimmedPhone)
    formData.set('photo', photo)

    setError('')
    setSubmitting(true)
    try {
      await createReport(formData)
      setCreated(true)
      redirectTimerRef.current = window.setTimeout(() => {
        void navigate('/reportes')
      }, 1200)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar el reporte.')
    } finally {
      setSubmitting(false)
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
            <p className="form-feedback form-success" role="status">
              <CheckCircle2 aria-hidden="true" size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Reporte creado correctamente. Redirigiendo a la lista de reportes…{' '}
              <Link to="/reportes">Ver lista ahora</Link>
            </p>
          )}

          <form className="form" onSubmit={handleSubmit} aria-busy={submitting}>
            <label className="field">
              Dirección
              <input
                name="address"
                placeholder="Ej. Av. Universidad 410, esquina con Juárez"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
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
                onChange={(event) => setDescription(event.target.value)}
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
                  onChange={(event) => setSeverity(event.target.value as Severity)}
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
                  onChange={(event) => setReporterPhone(event.target.value)}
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
                <p className="form-feedback form-error" role="alert">
                  {photoError}
                </p>
              )}
            </div>

            {error && (
              <p className="form-feedback form-error" role="alert">
                {error}
              </p>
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
