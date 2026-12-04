import { ArrowRight, Droplets } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { login, register } from '../api'
import { useSession } from '../session'

type AuthMode = 'login' | 'register'
type AuthNavigationState = { from?: string; registeredEmail?: string }

export function AuthPage({ mode }: { mode: AuthMode }) {
  const registering = mode === 'register'
  const { user, signIn } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const navigationState = location.state as AuthNavigationState | null
  const destination = navigationState?.from === '/reportes/nuevo'
    ? '/reportes/nuevo'
    : '/reportes'
  const registeredEmail = navigationState?.registeredEmail
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={destination} replace />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim()

    if (registering && (!name || password.length < 8)) {
      setError('Escribe tu nombre y una contraseña de al menos 8 caracteres.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      if (registering) {
        await register({ name, email, password })
        void navigate('/login', {
          replace: true,
          state: { from: destination, registeredEmail: email },
        })
      } else {
        const account = await login({ email, password })
        signIn(account)
        void navigate(destination, { replace: true })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  const title = registering ? 'Crear cuenta' : 'Iniciar sesión'

  return (
    <div className="page-width page-section auth">
      <aside className="auth-intro">
        <div className="auth-intro-content">
          <span className="auth-mark"><Droplets aria-hidden="true" size={30} /></span>
          <p className="auth-intro-title">Cuidemos el agua en nuestra comunidad.</p>
          <p>Consulta y reporta fugas de agua en la vía pública.</p>
        </div>
      </aside>

      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-card-inner">
          <h1 id="auth-title">{title}</h1>
          <p className="auth-description">
            {registering ? 'Regístrate para acceder a AguaFix.' : 'Ingresa con tu cuenta de AguaFix.'}
          </p>
          {!registering && registeredEmail && (
            <p className="form-feedback form-success" role="status">
              Tu cuenta fue creada. Ya puedes iniciar sesión.
            </p>
          )}
          <form className="form" onSubmit={submit} aria-busy={submitting}>
            {registering && (
              <label className="field">
                Nombre
                <input name="name" autoComplete="name" required disabled={submitting} />
              </label>
            )}
            <label className="field">
              Correo electrónico
              <input
                type="email"
                name="email"
                autoComplete="username"
                defaultValue={registering ? undefined : registeredEmail}
                required
                disabled={submitting}
              />
            </label>
            <label className="field">
              Contraseña
              <input
                type="password"
                name="password"
                autoComplete={registering ? 'new-password' : 'current-password'}
                minLength={registering ? 8 : undefined}
                aria-describedby={registering ? 'password-hint' : undefined}
                required
                disabled={submitting}
              />
              {registering && <small id="password-hint">Mínimo 8 caracteres.</small>}
            </label>
            {error && <p className="form-feedback form-error" role="alert">{error}</p>}
            <button className="button button-primary form-submit" type="submit" disabled={submitting}>
              {submitting ? (registering ? 'Creando cuenta…' : 'Iniciando sesión…') : title}
              <ArrowRight aria-hidden="true" size={19} />
            </button>
          </form>
          <p className="auth-switch">
            {registering ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
            <Link
              to={registering ? '/login' : '/registro'}
              state={{ from: destination }}
            >
              {registering ? 'Iniciar sesión' : 'Crear cuenta'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
