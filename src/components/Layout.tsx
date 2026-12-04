import { Droplet, LogOut, Plus } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useSession } from '../session'

export function Layout() {
  const { user, signOut } = useSession()
  const navigate = useNavigate()

  function logout() {
    signOut()
    void navigate('/login', { replace: true })
  }

  return (
    <>
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark"><Droplet aria-hidden="true" size={21} /></span>
            AguaFix
          </Link>
          <nav className="site-nav" aria-label="Navegación principal">
            {user ? (
              <>
                <NavLink className="nav-link" to="/reportes" end>Reportes</NavLink>
                <NavLink className="nav-link" to="/usuarios">Usuarios</NavLink>
                <NavLink className="nav-link nav-new" to="/reportes/nuevo">
                  <Plus aria-hidden="true" size={16} /> Nuevo reporte
                </NavLink>
              </>
            ) : (
              <>
                <NavLink className="nav-link" to="/login">Entrar</NavLink>
                <NavLink className="nav-link" to="/registro">Crear cuenta</NavLink>
              </>
            )}
          </nav>
          {user && (
            <div className="header-account">
              <span className="greeting">Hola, {user.name}</span>
              <button className="button button-quiet logout" type="button" onClick={logout}>
                <LogOut aria-hidden="true" size={17} /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </header>
      <main id="contenido" tabIndex={-1}><Outlet /></main>
    </>
  )
}
