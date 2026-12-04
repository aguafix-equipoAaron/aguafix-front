import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { Layout } from './components/Layout'
import { AuthPage } from './pages/AuthPage'
import { NewReportPage } from './pages/NewReportPage'
import { ReportsPage } from './pages/ReportsPage'
import { UsersPage } from './pages/UsersPage'
import { SessionProvider } from './SessionProvider'
import { useSession } from './session'

function StartPage() {
  const { user } = useSession()
  return <Navigate to={user ? '/reportes' : '/login'} replace />
}

function ProtectedRoutes() {
  const { user } = useSession()
  const { pathname } = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: pathname }} replace />
}

function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<StartPage />} />
            <Route path="login" element={<AuthPage key="login" mode="login" />} />
            <Route path="registro" element={<AuthPage key="registro" mode="register" />} />
            <Route element={<ProtectedRoutes />}>
              <Route path="reportes" element={<ReportsPage />} />
              <Route path="usuarios" element={<UsersPage />} />
              <Route path="reportes/nuevo" element={<NewReportPage />} />
            </Route>
            <Route path="*" element={<StartPage />} />
          </Route>
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  )
}

export default App
