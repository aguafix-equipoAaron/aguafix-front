import { Camera, CheckCircle2, CircleAlert, Clock3, Droplet, MapPin, Phone, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getReports, type Report, type Severity } from '../api'

const severityLabels: Record<Severity, string> = { low: 'Baja', medium: 'Media', high: 'Alta' }
const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' })

type ReportsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; reports: Report[] }

function ReportPhoto({ url, label, placeholder }: {
  url: string | null
  label: string
  placeholder: string
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (url && failedUrl !== url) {
    return (
      <img
        className="report-photo"
        src={url}
        alt={label}
        loading="lazy"
        onError={() => setFailedUrl(url)}
      />
    )
  }

  return (
    <div className="report-photo photo-placeholder">
      <Camera aria-hidden="true" size={23} />
      <span>{placeholder}</span>
    </div>
  )
}

function ReportCard({ report }: { report: Report }) {
  const date = new Date(report.createdAt)
  const validDate = Number.isFinite(date.getTime())

  return (
    <article className="report-card">
      {report.isResolved && report.repairPhotoUrl ? (
        <div className="report-photos report-photos-pair">
          <figure>
            <ReportPhoto url={report.photoUrl} label="Foto de la fuga" placeholder="Sin foto de la fuga" />
            <figcaption>Fuga</figcaption>
          </figure>
          <figure>
            <ReportPhoto url={report.repairPhotoUrl} label="Foto de la reparación" placeholder="Foto no disponible" />
            <figcaption>Reparación</figcaption>
          </figure>
        </div>
      ) : (
        <div className="report-photos">
          <ReportPhoto url={report.photoUrl} label="Foto de la fuga" placeholder="Sin foto de la fuga" />
        </div>
      )}
      <div className="report-card-body">
        <div className="report-tags">
          <span className={`tag severity-${report.severity}`}>
            Severidad {severityLabels[report.severity] ?? 'sin clasificar'}
          </span>
          {report.isResolved && (
            <span className="tag tag-resolved">
              <CheckCircle2 aria-hidden="true" size={14} /> Resuelto
            </span>
          )}
        </div>
        <h2><MapPin size={18} aria-hidden="true" /> {report.address}</h2>
        <p className="report-description">{report.description}</p>
        <ul className="report-meta">
          <li>
            <Phone size={15} aria-hidden="true" />
            <span>{report.reporterPhone}</span>
          </li>
          <li>
            <Clock3 size={15} aria-hidden="true" />
            {validDate ? <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time> : 'Fecha no disponible'}
          </li>
        </ul>
      </div>
    </article>
  )
}

export function ReportsPage() {
  const [state, setState] = useState<ReportsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getReports(controller.signal).then(
      (reports) => {
        if (!controller.signal.aborted) setState({ status: 'ready', reports })
      },
      (error: Error) => {
        if (!controller.signal.aborted) setState({ status: 'error', message: error.message })
      },
    )

    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className="page-width page-section" aria-labelledby="reports-title">
      <div className="page-heading reports-heading">
        <div>
          <h1 id="reports-title">Reportes de fugas</h1>
          <p>Consulta las fugas de agua reportadas y sus reparaciones.</p>
        </div>
        <Link className="button button-primary" to="/reportes/nuevo">
          <Plus aria-hidden="true" size={19} /> Nuevo reporte
        </Link>
      </div>
      {state.status === 'loading' && (
        <div className="notice" role="status">
          <Droplet aria-hidden="true" size={26} />
          <p>Cargando reportes…</p>
        </div>
      )}
      {state.status === 'error' && (
        <div className="notice">
          <CircleAlert aria-hidden="true" size={28} />
          <h2>No se pudieron cargar los reportes</h2>
          <p role="alert">{state.message}</p>
          <button type="button" className="button button-secondary" onClick={retry}>
            Volver a intentar
          </button>
        </div>
      )}
      {state.status === 'ready' && (
        state.reports.length > 0 ? (
          <ul className="reports-grid">
            {state.reports.map((report) => (
              <li key={report.id}><ReportCard report={report} /></li>
            ))}
          </ul>
        ) : (
          <div className="notice">
            <Droplet aria-hidden="true" size={29} />
            <h2>Aún no hay reportes</h2>
            <Link className="button button-secondary" to="/reportes/nuevo">Crea el primero</Link>
          </div>
        )
      )}
    </section>
  )
}
