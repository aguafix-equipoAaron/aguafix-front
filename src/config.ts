export const API_URL = (
  import.meta.env.VITE_API_URL?.trim() || 'http://aguafixed.ddns.net/api'
).replace(/\/+$/, '')
