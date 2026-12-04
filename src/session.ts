import { createContext, useContext } from 'react'
import type { User } from './api'

export type SessionUser = Pick<User, 'id' | 'name' | 'email'>

export const SessionContext = createContext<{
  user: SessionUser | null
  signIn: (user: SessionUser) => void
  signOut: () => void
} | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('Falta el proveedor de sesión de AguaFix.')
  return session
}
