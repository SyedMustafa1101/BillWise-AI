import { useCallback } from 'react'
import { fetchHealth } from '../api/health'
import { PageHeading } from '../components/Workspace'
import { useResource } from '../hooks/useResource'

export default function Settings() {
  const load = useCallback((signal: AbortSignal) => fetchHealth(signal), [])
  const health = useResource(load)
  return <>
    <PageHeading eyebrow="WORKSPACE" title="Workspace settings" description="Connection and local workspace information." />
    <section className="form-panel"><h2>API connection</h2>
      <p role="status">{health.loading ? 'Checking connection…' : health.error ? 'API unavailable. Check the backend and proxy configuration.' : 'Connected to ' + health.data?.service + ' · ' + health.data?.version}</p>
      <button className="secondary" onClick={health.reload}>Check connection</button>
    </section>
    <section className="form-panel" id="privacy"><h2>Data &amp; privacy</h2>
      <p>This local prototype stores bills in the configured SQLite database. It has no authentication or user isolation. Keep it on a trusted machine and avoid entering sensitive identifiers for demonstrations.</p>
    </section>
  </>
}
