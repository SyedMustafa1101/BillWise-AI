import { useEffect, useRef, useState } from 'react'
import { BrandMark } from './BrandMark'

const links = [['/', 'Home'], ['/bills', 'Bills'], ['/analytics', 'Analytics'], ['/reminders', 'Reminders'], ['/insights', 'AI Insights']]
export function Navigation({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const profile = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    setOpen(false)
    if (profile.current) profile.current.open = false
  }, [path])
  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); if (profile.current) profile.current.open = false }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  return <header className="site-header">
    <div className="nav-inner">
      <a className="brand" href="#/" aria-label="BillWise AI home"><BrandMark /><span>BillWise <b>AI</b></span></a>
      <nav className={open ? 'main-nav expanded' : 'main-nav'} aria-label="Main navigation">
        {links.map(([href, title]) => {
          const active = href === '/' ? path === '/' : path.startsWith(href)
          return <a key={href} href={'#' + href} aria-current={active ? 'page' : undefined} onClick={() => { setOpen(false); if (active && href === '/') window.scrollTo({ top: 0, behavior: 'auto' }) }}>{title}</a>
        })}
        <a className="mobile-settings" href="#/settings" onClick={() => setOpen(false)}>Settings</a>
      </nav>
      <div className="nav-actions">
        <details className="profile-menu" ref={profile}>
          <summary aria-label="Workspace menu"><span className="profile-glyph">B</span></summary>
          <div className="profile-popover"><a href="#/settings" onClick={() => { if (profile.current) profile.current.open = false }}>Workspace settings</a></div>
        </details>
        <a className="nav-cta" href="#/bills/new">Add bill <span aria-hidden="true">↗</span></a>
        <button className="menu-toggle" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      </div>
    </div>
  </header>
}
