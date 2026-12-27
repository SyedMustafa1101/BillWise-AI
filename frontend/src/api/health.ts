export interface HealthResponse {
  status: 'ok'
  service: string
  version: string
}

const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '')

export async function fetchHealth(signal: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${apiBase}/health`, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Health request failed (${response.status}).`)
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || !('status' in data) || data.status !== 'ok'
    || !('service' in data) || typeof data.service !== 'string'
    || !('version' in data) || typeof data.version !== 'string') {
    throw new Error('The API returned an unexpected response.')
  }
  return { status: data.status, service: data.service, version: data.version }
}
