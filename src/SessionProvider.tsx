import { useEffect, useState, type ReactNode } from 'react'
import { SessionContext, type SessionUser } from './session'

const STORAGE_KEY = 'aguafix.session'

function readSession(value: string | null): SessionUser | null {
  try {
    const user = JSON.parse(value ?? 'null') as Partial<SessionUser> | null
    if (
      user &&
      typeof user.id === 'number' &&
      Number.isInteger(user.id) &&
      typeof user.name === 'string' &&
      typeof user.email === 'string'
    ) {
      return { id: user.id, name: user.name, email: user.email }
    }
  } catch {
    return null
  }
  return null
}

function loadSession() {
  try {
    return readSession(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(loadSession)

  useEffect(() => {
    function syncSession(event: StorageEvent) {
      if (event.storageArea === localStorage && (event.key === STORAGE_KEY || event.key === null)) {
        setUser(readSession(event.newValue))
      }
    }
    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [])

  function signIn({ id, name, email }: SessionUser) {
    const nextUser = { id, name, email }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }

  function signOut() {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <SessionContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  )
}
