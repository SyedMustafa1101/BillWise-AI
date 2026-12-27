import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { AllBills, BillDetail } from './pages/Bills'
import { BillForm, EditBill } from './pages/BillForm'
import { Reminders } from './pages/Reminders'
import Settings from './pages/Settings'

const Home = lazy(() => import('./pages/Home'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Insights = lazy(() => import('./pages/Insights'))
function currentPath() { return location.hash.startsWith('#/') ? location.hash.slice(1) : '/' }

export default function App() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    function navigate() { setPath(currentPath()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const edit = path.match(/^\/bills\/(\d+)\/edit$/)
  const detail = path.match(/^\/bills\/(\d+)$/)
  let page
  if (path === '/') page = <Home />
  else if (path === '/bills') page = <AllBills />
  else if (path === '/bills/new') page = <BillForm />
  else if (edit) page = <EditBill id={Number(edit[1])} />
  else if (detail) page = <BillDetail id={Number(detail[1])} />
  else if (path === '/analytics') page = <Analytics />
  else if (path === '/insights') page = <Insights />
  else if (path === '/reminders') page = <Reminders />
  else if (path === '/settings') page = <Settings />
  else page = <div className="notice">Page not found. <a href="#/">Return home</a></div>
  return <div className="app-shell">
    <a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>Skip to main content</a>
    <Navigation path={path} />
    <main id="main-content" tabIndex={-1} className={path === '/' ? 'home-main' : 'workspace'} key={path}>
      <Suspense fallback={<div className="notice" role="status">Loading…</div>}>{page}</Suspense>
    </main>
  </div>
}
