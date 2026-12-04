import { API_URL } from './config'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  name: string
  isNotificationEnabled?: boolean
}

export interface User {
  id: number
  name: string
  email: string
  isNotificationEnabled: boolean
}

export type Severity = 'low' | 'medium' | 'high'

export interface Report {
  id: number
  address: string
  description: string
  severity: Severity
  reporterPhone: string
  isResolved: boolean
  photoUrl: string | null
  repairPhotoUrl: string | null
  createdAt: string
}

function errorMessage(body: unknown, status: number) {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body
    if (typeof message === 'string' && message.trim()) return message
    if (Array.isArray(message)) {
      const messages = message.filter(
        (item): item is string => typeof item === 'string' && Boolean(item.trim()),
      )
      if (messages.length) return messages.join(' · ')
    }
  }

  return `La API respondió con un error (${status}).`
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, options)
  } catch (error) {
    if (options?.signal?.aborted) throw error
    throw new Error('No se pudo conectar con la API de AguaFix. Intenta de nuevo.')
  }

  const body = await response.json().catch(() => undefined)
  if (!response.ok) throw new Error(errorMessage(body, response.status))
  if (body === undefined) throw new Error('La API devolvió una respuesta inesperada.')
  return body as T
}

function postJson<T>(path: string, data: LoginInput | RegisterInput) {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export const register = (data: RegisterInput) => postJson<User>('/auth/register', data)
export const login = (data: LoginInput) => postJson<User>('/auth/login', data)
export async function getUsers(signal?: AbortSignal) {
  const users = await request<User[]>('/users', { signal })
  if (!Array.isArray(users)) throw new Error('La API devolvió una lista de usuarios inválida.')
  return users
}
export async function getReports(signal?: AbortSignal) {
  const reports = await request<Report[]>('/reports', { signal })
  if (!Array.isArray(reports)) throw new Error('La API devolvió una lista de reportes inválida.')
  return reports
}
export const createReport = (data: FormData) =>
  request<Report>('/reports', { method: 'POST', body: data })
export const resolveReport = (id: number, data: FormData) =>
  request<Report>(`/reports/${id}/resolve`, { method: 'PATCH', body: data })
