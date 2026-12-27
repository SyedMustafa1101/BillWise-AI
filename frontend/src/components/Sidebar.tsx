import { BrandMark } from './BrandMark'

const links = [
  { path: '/', label: 'Overview', icon: '◫' },
  { path: '/bills', label: 'All Bills', icon: '▤' },
  { path: '/bills/new', label: 'Add Bill', icon: '+' },
  { path: '/reminders', label: 'Reminders', icon: '◷' },
  { path: '/settings', label: 'Settings', icon: '⚙' },
]

export function Sidebar({ path }: { path: string }) {
  return <aside className="sidebar">
    <a className="brand" href="#/" aria-label="BillWise AI overview"><BrandMark /><span>BillWise <strong>AI</strong></span></a>
    <div className="sidebar-label">WORKSPACE</div>
    <nav aria-label="Workspace navigation" className="workspace-nav">
      {links.map(link => {
        const active = path === link.path || (link.path === '/bills' && path.startsWith('/bills/') && path !== '/bills/new')
        return <a key={link.path} className={'nav-item' + (active ? ' active' : '')} href={'#' + link.path}
          aria-current={active ? 'page' : undefined}><span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}</a>
      })}
    </nav>
    <div className="sidebar-footer"><span className="small-dot" /> Local workspace</div>
  </aside>
}
