import { useEffect, useState } from 'react'
import { getUsers, type User } from '../api'

export function UsersPage() {
  const [users, setUsers] = useState<User[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getUsers(controller.signal).then(
      (result) => { if (!controller.signal.aborted) setUsers(result) },
      (cause: Error) => { if (!controller.signal.aborted) setError(cause.message) },
    )
    return () => controller.abort()
  }, [attempt])

  return (
    <section className="page-width page-section" aria-labelledby="users-title">
      <div className="page-heading"><h1 id="users-title">Usuarios</h1></div>
      {error ? (
        <div className="notice">
          <p role="alert">{error}</p>
          <button className="button button-secondary" type="button" onClick={() => {
            setError('')
            setAttempt((value) => value + 1)
          }}>Volver a intentar</button>
        </div>
      ) : users === null ? (
        <p className="notice" role="status">Cargando usuarios…</p>
      ) : users.length === 0 ? (
        <p className="notice">Aún no hay usuarios registrados.</p>
      ) : (
        <ul className="reports-grid">
          {users.map(({ id, name, email }) => (
            <li className="report-card" key={id}>
              <div className="report-card-body">
                <h2>{name}</h2>
                <p>{email}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
