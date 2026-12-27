import { useEffect, useState } from 'react'
import { fetchHealth, type HealthResponse } from './api/health'
import { BrandMark } from './components/BrandMark'
import { SignalArtwork } from './components/SignalArtwork'

type Connection = { state: 'loading' } | { state: 'online'; data: HealthResponse } | { state: 'offline'; message: string }

function App() {
  const [connection, setConnection] = useState<Connection>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    fetchHealth(controller.signal)
      .then(data => { if (active) setConnection({ state: 'online', data }) })
      .catch(() => {
        if (active) setConnection({ state: 'offline', message: 'Start the FastAPI server and try again.' })
      })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [attempt])

  function retry() {
    setConnection({ state: 'loading' })
    setAttempt(value => value + 1)
  }

  return (
    <div className="app-shell">
      <a href="#overview" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white">Skip to main content</a>
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="BillWise AI overview">
          <BrandMark />
          <span>BillWise <strong>AI</strong></span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Workspace navigation">
          <a className="nav-item" href="#overview" aria-current="page">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>
            Overview
          </a>
        </nav>
        <div className="sidebar-footer"><span className="small-dot" /> Local workspace</div>
      </aside>
      <div className="content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="divider">/</span><strong>Overview</strong></div>
          <div className={`connection-pill ${connection.state}`} role="status">
            <span className="status-dot" />
            {connection.state === 'online' ? 'API connected' : connection.state === 'loading' ? 'Connecting' : 'API offline'}
          </div>
        </header>
        <main id="overview" className="main-content" tabIndex={-1}>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <div className="eyebrow"><span /> BILLWISE WORKSPACE</div>
              <h1 id="hero-title">Your utility<br /><em>workspace.</em></h1>
              <p>A foundation for managing utility expenses and making sense of your spending.</p>
              <a className="hero-link" href="#connection">View connection status <span aria-hidden="true">↗</span></a>
            </div>
            <div className="art-wrap"><SignalArtwork /></div>
          </section>
          <section id="connection" className="details" aria-labelledby="connection-title">
            <div className="section-heading"><div><div className="eyebrow muted">SYSTEM STATUS</div><h2 id="connection-title">Workspace connection</h2></div></div>
            <div className="detail-grid">
              <article className="panel">
                <div className="panel-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M3 12h4l3-7 4 14 3-7h4" /></svg>
                </div>
                <div className="panel-label">Backend service</div>
                <h3>{connection.state === 'online' ? 'Connected' : connection.state === 'loading' ? 'Checking connection' : 'Connection unavailable'}</h3>
                <p aria-live="polite">{connection.state === 'online'
                  ? `${connection.data.service} is responding · v${connection.data.version}`
                  : connection.state === 'offline' ? connection.message : 'Checking the local health endpoint.'}</p>
                <button className="retry-button" onClick={retry} disabled={connection.state === 'loading'}>Check again <span aria-hidden="true">↻</span></button>
              </article>
              <article className="panel">
                <div className="panel-icon lime" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M5 5h14v14H5zM5 9h14M9 5v14" /></svg>
                </div>
                <div className="panel-label">Project foundation</div>
                <h3>Utility expense platform</h3>
                <p>Electricity, gas, internet and mobile bills will be supported in later phases.</p>
                <div className="phase-tag">PHASE 1 · FOUNDATION</div>
              </article>
            </div>
          </section>
          <footer className="page-footer"><span>BillWise AI</span><span>Local development workspace</span></footer>
        </main>
      </div>
    </div>
  )
}

export default App
