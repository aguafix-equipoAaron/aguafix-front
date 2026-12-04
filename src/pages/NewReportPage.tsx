import { Camera } from 'lucide-react'
import { Link } from 'react-router'

export function NewReportPage() {
  return (
    <section className="page-width page-section">
      <div className="page-heading">
        <h1>Nuevo reporte</h1>
      </div>
      <div className="notice">
        <Camera aria-hidden="true" size={30} />
        <h2>Formulario en preparación</h2>
        <Link className="button button-secondary" to="/reportes">Volver a reportes</Link>
      </div>
    </section>
  )
}
