import { useCallback, useState, type FormEvent } from 'react'
import { analyticsApi, rangeQuery, type Comparison } from '../api/analytics'
import { money } from '../api/bills'
import { CategoryChart, ConsumptionChart, SpendingChart } from '../components/AnalyticsCharts'
import { BillTable } from './Bills'
import { EmptyState, Field, PageHeading, ResourceState } from '../components/Workspace'
import { useResource } from '../hooks/useResource'

function ComparisonPanel({ period, anchor }: { period: 'month' | 'year'; anchor: string }) {
  const load = useCallback((signal: AbortSignal) => analyticsApi.comparison(period, anchor, signal), [period, anchor])
  const result = useResource(load)
  const data: Comparison | null = result.data
  return <div className="comparison-panel">
    <div className="eyebrow">PAID SPENDING COMPARISON</div>
    {result.loading ? <p>Loading comparison…</p> : result.error ? <p role="alert">{result.error} <button onClick={result.reload}>Retry</button></p>
      : data && data.change !== null ? <>
        <strong>{Number(data.change) > 0 ? '+' : ''}{money(data.change)}</strong>
        <p>{data.current_label} vs {data.previous_label}{period === 'year' ? ' · full calendar years' : ''}{data.change_percent !== null ? ' · ' + Number(data.change_percent).toFixed(1) + '%' : ' · percentage unavailable'}</p>
      </> : <p>{data?.reason || 'A comparable previous period is unavailable.'}</p>}
  </div>
}
export default function Analytics() {
  const [mode, setMode] = useState<'month' | 'year'>('month')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [range, setRange] = useState('')
  const [rangeError, setRangeError] = useState('')
  const load = useCallback(async (signal: AbortSignal) => {
    const [overview, monthly, yearly, categories, consumption] = await Promise.all([
      analyticsApi.overview(range, signal), analyticsApi.monthly(range, signal), analyticsApi.yearly(range, signal),
      analyticsApi.categories(range, signal), analyticsApi.consumption(range, signal),
    ])
    return { overview, monthly, yearly, categories, consumption }
  }, [range])
  const resource = useResource(load)
  const data = resource.data
  function apply(event: FormEvent) {
    event.preventDefault()
    if (start && end && start > end) { setRangeError('Start month must be before or equal to end month.'); return }
    setRangeError(''); setRange(rangeQuery(start, end))
  }
  return <>
    <PageHeading eyebrow="FINANCIAL ANALYTICS" title="Spending in focus." description="Explore your recorded utility expenses and electricity usage over time."
      action={<div className="actions"><button className="secondary" onClick={() => window.print()}>Print summary</button><a className="secondary" href={analyticsApi.exportUrl(range)} download>Export CSV <span aria-hidden="true">↗</span></a></div>} />
    <form className="range-filter" onSubmit={apply}>
      <Field label="From month"><input type="month" value={start} onChange={e => setStart(e.target.value)} /></Field>
      <Field label="To month"><input type="month" value={end} onChange={e => setEnd(e.target.value)} /></Field>
      <button className="secondary">Apply range</button>
      {(start || end || range) && <button type="button" className="text-link" onClick={() => { setStart(''); setEnd(''); setRange(''); setRangeError('') }}>Clear</button>}
    </form>
    {rangeError && <p className="field-error" role="alert">{rangeError}</p>}
    <ResourceState {...resource} retry={resource.reload} />
    {!resource.loading && !resource.error && data && <>
      <div className="metric-band">
        {[['Total billed', data.overview.billed_amount], ['Paid', data.overview.paid_amount],
          ['Unpaid', data.overview.unpaid_amount], ['Overdue', data.overview.overdue_amount]].map(([name, value]) =>
          <div key={name}><span>{name}</span><strong>{money(value)}</strong></div>)}
      </div>
      {!data.overview.bill_count ? <EmptyState title="No records in this range" description="Add bills or change the selected months to explore analytics."
        action={<a className="primary" href="#/bills/new">Add bill</a>} /> : <>
        <section className="analytics-section">
          <div className="section-bar"><div><div className="eyebrow muted">01 / EXPENDITURE</div><h2>Spending over time</h2></div>
            <div className="segmented" aria-label="Spending interval">{(['month', 'year'] as const).map(m =>
              <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'month' ? 'Monthly' : 'Yearly'}</button>)}</div></div>
          <div className="legend"><span><i className="violet" />Paid</span><span><i className="cyan" />Unpaid</span><span><i className="coral" />Overdue</span></div>
          <SpendingChart points={mode === 'month' ? data.monthly : data.yearly} mode={mode} />
          <details className="data-table"><summary>View spending data</summary><table><thead><tr><th>Period</th><th>Paid</th><th>Unpaid</th><th>Overdue</th></tr></thead><tbody>
            {(mode === 'month' ? data.monthly : data.yearly).map(p => <tr key={p.period}><th>{p.period}</th><td>{money(p.paid_amount)}</td><td>{money(p.unpaid_amount)}</td><td>{money(p.overdue_amount)}</td></tr>)}
          </tbody></table></details>
          <p className="chart-note">Amounts are grouped by billing month and current payment status. Missing periods are not recorded as zero.</p>
          {data.overview.last_month && <ComparisonPanel key={mode + data.overview.last_month} period={mode} anchor={data.overview.last_month} />}
        </section>
        <div className="analytics-split">
          <section className="analytics-section"><div className="eyebrow muted">02 / CATEGORIES</div><h2>Utility breakdown</h2><CategoryChart points={data.categories} />
            <details className="data-table"><summary>View category data</summary><table><thead><tr><th>Category</th><th>Billed</th></tr></thead><tbody>{data.categories.map(p => <tr key={p.category}><th>{p.category}</th><td>{money(p.billed_amount)}</td></tr>)}</tbody></table></details></section>
          <section className="analytics-section"><div className="eyebrow muted">03 / CONSUMPTION</div><h2>Electricity usage</h2>
            <ConsumptionChart points={data.consumption} />
            <details className="data-table"><summary>View consumption data</summary><table><thead><tr><th>Month</th><th>kWh</th></tr></thead><tbody>{data.consumption.map(p => <tr key={p.period}><th>{p.period}</th><td>{p.electricity_kwh}</td></tr>)}</tbody></table></details><p className="chart-note">Recorded electricity only, in kWh. This is separate from PKR billed amounts. Lines connect observed months.</p></section>
        </div>
        <section className="analytics-section"><div className="eyebrow muted">04 / ACTIVITY</div><h2>Recent bills</h2><BillTable bills={data.overview.recent} /></section>
      </>}
    </>}
  </>
}
