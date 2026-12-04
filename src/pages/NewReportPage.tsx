import { ArrowLeft, CheckCircle2, Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { createReport, type Severity } from '../api'
import '../styles/new-report.css'

const severityOptions: Array<{ value: Severity; label: string }> = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
]

export function NewReportPage() {
  const navigate = useNavigate()
  const redirectTimerRef = useRef<number | null>(null)

  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<Severity>('medium')
  const [reporterPhone, setReporterPhone] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(false)

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current)
      }
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || created) return

    const trimmedAddress = address.trim()
    const trimmedDescription = description.trim()
    const trimmedPhone = reporterPhone.trim()

    if (!trimmedAddress || !trimmedDescription || !trimmedPhone) {
      setError('Completa la dirección, la descripción y el teléfono de contacto.')
      return
    }

    if (!photo) {
      setError('Selecciona una fotografía de la fuga antes de enviar el reporte.')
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
              <div className="file-input-box">
                <input
                  id="report-photo-input"
                  type="file"
                  name="photo"
                  accept="image/*"
                  onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
                  required
                  disabled={submitting || created}
                />
                <small>Formatos de imagen admitidos (JPG, PNG, WebP). Tamaño máximo: 5 MB.</small>
              </div>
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
                disabled={submitting || created}
              >
                <Send aria-hidden="true" size={17} />
                {submitting ? 'Enviando…' : 'Enviar reporte'}
              </button>
            </div>
          </form>
        </div>

        <aside className="new-report-aside" aria-label="Indicaciones del reporte">
          <h2>Datos para la cuadrilla</h2>
          <ul className="new-report-tips">
            <li>Incluye calle, número o cruce más cercano para ubicar la fuga con rapidez.</li>
            <li>Adjunta una fotografía clara donde se aprecie el punto de salida de agua.</li>
            <li>Selecciona severidad Alta cuando el flujo obstruya la vialidad o sea continuo.</li>
          </ul>
        </aside>
      </div>
    </section>
  )
}
