import { useCallback } from 'react'
import { billsApi, money } from '../api/bills'
import { EmptyState, PageHeading, ResourceState } from '../components/Workspace'
import { useResource } from '../hooks/useResource'
import { BillTable } from './Bills'

export function Overview() {
  const load = useCallback(async (signal: AbortSignal) => {
    const [summary, recent] = await Promise.all([
      billsApi.summary(signal),
      billsApi.list(new URLSearchParams({ page_size: '5', sort_by: 'billing_month', sort_order: 'desc' }), signal),
    ])
    return { summary, recent: recent.items }
  }, [])
  const resource = useResource(load)
  const summary = resource.data?.summary
  return <>
    <PageHeading eyebrow="WORKSPACE" title="Overview" description="Your recorded utility expenses at a glance."
      action={<a className="primary" href="#/bills/new">+ Add bill</a>} />
    <ResourceState {...resource} retry={resource.reload} />
    {!resource.loading && !resource.error && summary && <>
      <section className="metric-grid" aria-label="Bill summary">
        {[
          ['Recorded bills', String(summary.total_bills), 'All saved records'],
          ['Paid', money(summary.paid_amount), 'Paid bills'],
          ['Unpaid', money(summary.unpaid_amount), 'Not yet overdue'],
          ['Overdue', money(summary.overdue_amount), 'Past the due date'],
        ].map(([title, value, caption]) => <article key={title} className={'metric metric-' + title.toLowerCase().replace(' ', '-')}>
          <div className="panel-label">{title}</div><strong>{value}</strong><small>{caption}</small>
        </article>)}
      </section>
      <section className="workspace-section">
        <div className="section-line"><div><div className="eyebrow muted">RECORDS</div><h2>Recent bills</h2></div>
          <a className="secondary" href="#/bills">All bills</a></div>
        {resource.data!.recent.length ? <BillTable bills={resource.data!.recent} />
          : <EmptyState title="No bills recorded yet" description="Add your first utility bill to see your workspace summary."
              action={<a className="primary" href="#/bills/new">Add bill</a>} />}
      </section>
    </>}
  </>
}
