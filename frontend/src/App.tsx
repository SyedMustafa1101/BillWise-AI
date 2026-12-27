import { useCallback, useEffect, useState } from 'react'
import { fetchHealth } from './api/health'
import { Sidebar } from './components/Sidebar'
import { PageHeading } from './components/Workspace'
import { useResource } from './hooks/useResource'
import { AllBills, BillDetail } from './pages/Bills'
import { BillForm, EditBill } from './pages/BillForm'
import { Overview } from './pages/Overview'
import { Reminders } from './pages/Reminders'

function currentPath() {
  return location.hash.startsWith('#/') ? location.hash.slice(1) : '/'
}

function App() {
  const [path, setPath] = useState(currentPath)
  const healthLoad = useCallback((signal: AbortSignal) => fetchHealth(signal), [])
  const health = useResource(healthLoad)
  useEffect(() => {
    function navigate() { setPath(currentPath()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const edit = path.match(/^\/bills\/(\d+)\/edit$/)
  const detail = path.match(/^\/bills\/(\d+)$/)
  let page
  if (path === '/') page = <Overview />
  else if (path === '/bills') page = <AllBills />
  else if (path === '/bills/new') page = <BillForm />
  else if (edit) page = <EditBill id={Number(edit[1])} />
  else if (detail) page = <BillDetail id={Number(detail[1])} />
  else if (path === '/reminders') page = <Reminders />
  else if (path === '/settings') page = <><PageHeading eyebrow="WORKSPACE" title="Settings"
    description="Workspace settings will be available in a future phase." /><div className="notice">Settings are currently a placeholder.</div></>
  else page = <div className="notice">Page not found. <a href="#/">Return to overview</a></div>
  return <div className="app-shell">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
      onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>Skip to main content</a>
    <Sidebar path={path} />
    <div className="content">
      <header className="topbar">
        <div className="breadcrumb"><span>Workspace</span><span className="divider">/</span><strong>BillWise AI</strong></div>
        <button className={'connection-pill ' + (health.error ? 'offline' : health.loading ? 'loading' : 'online')}
          onClick={health.reload} title="Recheck API connection">
          <span className="status-dot" />{health.loading ? 'Connecting' : health.error ? 'API offline' : 'API connected'}
        </button>
      </header>
      <main id="main-content" className="main-content" tabIndex={-1} key={path}>{page}</main>
    </div>
  </div>
}
export default App
