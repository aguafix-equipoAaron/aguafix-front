export const API_URL = (
  import.meta.env.VITE_API_URL?.trim() || 'http://aguafix-equipoN.ddns.net/api'
).replace(/\/+$/, '')
