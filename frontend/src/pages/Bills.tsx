import { useCallback, useState, type FormEvent } from 'react'
import { billsApi, categories, label, money, type Bill } from '../api/bills'
import { ConfirmDialog, EmptyState, Field, PageHeading, ResourceState, StatusBadge } from '../components/Workspace'
import { useResource } from '../hooks/useResource'

export function BillTable({ bills, onDelete }: { bills: Bill[]; onDelete?: (bill: Bill) => void }) {
  return <div className="table-wrap"><table>
    <thead><tr><th>Provider</th><th>Month</th><th>Amount</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>{bills.map(bill => <tr key={bill.id}>
      <td data-label="Provider"><strong>{bill.provider_name}</strong><small>{label(bill.utility_type)}</small></td>
      <td data-label="Month">{bill.billing_month}</td><td data-label="Amount" className="money-cell">{money(bill.amount)}</td>
      <td data-label="Due date">{bill.due_date}</td><td data-label="Status"><StatusBadge status={bill.status} /></td>
      <td data-label="Actions"><div className="row-actions"><a href={'#/bills/' + bill.id}>View</a>
        {onDelete && <><a href={'#/bills/' + bill.id + '/edit'}>Edit</a>
          <button onClick={() => onDelete(bill)}>Delete</button></>}</div></td>
    </tr>)}</tbody>
  </table></div>
}

export function AllBills() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [month, setMonth] = useState('')
  const [sort, setSort] = useState('billing_month:desc')
  const [filters, setFilters] = useState('')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState<Bill | null>(null)
  const load = useCallback((signal: AbortSignal) => {
    const params = new URLSearchParams(filters)
    params.set('page', String(page))
    params.set('page_size', '20')
    return billsApi.list(params, signal)
  }, [filters, page])
  const resource = useResource(load)
  function apply(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (category) params.set('utility_type', category)
    if (status) params.set('status', status)
    if (month) params.set('billing_month', month)
    const [sortBy, order] = sort.split(':')
    params.set('sort_by', sortBy)
    params.set('sort_order', order)
    setPage(1)
    setFilters(params.toString())
    resource.reload()
  }
  async function remove() {
    if (deleting) await billsApi.remove(deleting.id)
    setPage(1)
    resource.reload()
  }
  return <>
    <PageHeading eyebrow="BILL MANAGEMENT" title="All bills" description="Review and manage your recorded utility bills."
      action={<a className="primary" href="#/bills/new">+ Add bill</a>} />
    <form className="filter-bar" onSubmit={apply}>
      <Field label="Search"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Provider or consumer number" /></Field>
      <Field label="Category"><select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>
        {categories.map(c => <option key={c} value={c}>{label(c)}</option>)}</select></Field>
      <Field label="Status"><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>
        {['paid', 'unpaid', 'overdue'].map(s => <option key={s} value={s}>{label(s)}</option>)}</select></Field>
      <Field label="Billing month"><input type="month" value={month} onChange={e => setMonth(e.target.value)} /></Field>
      <Field label="Sort"><select value={sort} onChange={e => setSort(e.target.value)}>
        <option value="billing_month:desc">Newest month</option><option value="billing_month:asc">Oldest month</option>
        <option value="due_date:desc">Latest due</option><option value="due_date:asc">Earliest due</option></select></Field>
      <button className="secondary" type="submit">Apply filters</button>
    </form>
    <ResourceState {...resource} retry={resource.reload} />
    {!resource.loading && !resource.error && resource.data && (resource.data.total === 0
      ? <EmptyState title="No bills found" description="Add a bill or adjust your filters to see records here."
          action={<a className="primary" href="#/bills/new">Add bill</a>} />
      : <><BillTable bills={resource.data.items} onDelete={setDeleting} />
        <div className="pagination"><span>Page {page} · {resource.data.total} bills</span>
          <button className="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
          <button className="secondary" disabled={page * 20 >= resource.data.total} onClick={() => setPage(p => p + 1)}>Next</button></div></>)}
    {deleting && <ConfirmDialog title="Delete bill?" description={`Delete the ${deleting.provider_name} bill for ${deleting.billing_month}? Linked reminders will be kept.`}
      onCancel={() => setDeleting(null)} onConfirm={remove} />}
  </>
}

export function BillDetail({ id }: { id: number }) {
  const load = useCallback((signal: AbortSignal) => billsApi.get(id, signal), [id])
  const resource = useResource(load)
  const [deleting, setDeleting] = useState(false)
  const bill = resource.data
  return <>
    <PageHeading eyebrow="BILL MANAGEMENT" title="Bill details" description="Review the saved bill record."
      action={<a className="secondary" href="#/bills">Back to bills</a>} />
    <ResourceState {...resource} retry={resource.reload} />
    {!resource.loading && !resource.error && bill && <section className="form-panel">
      <div className="detail-title"><h2>{bill.provider_name}</h2><StatusBadge status={bill.status} /></div>
      <dl className="definition-grid">
        {[
          ['Category', label(bill.utility_type)], ['Billing month', bill.billing_month], ['Amount', money(bill.amount)],
          ['Due date', bill.due_date], ['Consumer number', bill.consumer_number], ['Issue date', bill.issue_date],
          ['Period start', bill.billing_period_start], ['Period end', bill.billing_period_end],
          ['Units consumed', bill.units_consumed], ['Previous reading', bill.previous_reading],
          ['Current reading', bill.current_reading], ['Payment date', bill.payment_date], ['Notes', bill.notes],
        ].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value ?? 'Not recorded'}</dd></div>)}
      </dl>
      <div className="actions"><a className="primary" href={`#/bills/${id}/edit`}>Edit bill</a>
        <button className="danger" onClick={() => setDeleting(true)}>Delete bill</button></div>
    </section>}
    {deleting && <ConfirmDialog title="Delete bill?" description="This removes the bill. Linked reminders will be kept."
      onCancel={() => setDeleting(false)} onConfirm={async () => { await billsApi.remove(id); location.hash = '#/bills' }} />}
  </>
}
