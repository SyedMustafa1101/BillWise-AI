import { useCallback, useState, type FormEvent } from 'react'
import { ApiError, billsApi, categories, label, today, type Bill, type BillInput, type UtilityType } from '../api/bills'
import { Field, PageHeading, ResourceState } from '../components/Workspace'
import { useResource } from '../hooks/useResource'

type TextField = 'provider_name' | 'consumer_number' | 'billing_month' | 'billing_period_start' |
  'billing_period_end' | 'issue_date' | 'due_date' | 'amount' | 'units_consumed' |
  'previous_reading' | 'current_reading' | 'payment_date' | 'notes'
type FormValues = Record<TextField, string> & { utility_type: UtilityType; status: 'paid' | 'unpaid' }

function initial(bill?: Bill): FormValues {
  return {
    utility_type: bill?.utility_type ?? 'electricity', provider_name: bill?.provider_name ?? '',
    consumer_number: bill?.consumer_number ?? '', billing_month: bill?.billing_month ?? today().slice(0, 7),
    billing_period_start: bill?.billing_period_start ?? '', billing_period_end: bill?.billing_period_end ?? '',
    issue_date: bill?.issue_date ?? '', due_date: bill?.due_date ?? '', amount: bill?.amount ?? '',
    units_consumed: bill?.units_consumed ?? '', previous_reading: bill?.previous_reading ?? '',
    current_reading: bill?.current_reading ?? '', status: bill?.status === 'paid' ? 'paid' : 'unpaid',
    payment_date: bill?.payment_date ?? '', notes: bill?.notes ?? '',
  }
}

export function BillForm({ bill }: { bill?: Bill }) {
  const [form, setForm] = useState<FormValues>(() => initial(bill))
  const [fields, setFields] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  function change(name: keyof FormValues, value: string) {
    setForm(previous => ({ ...previous, [name]: value }))
    setFields(previous => ({ ...previous, [name]: '' }))
  }
  function input(name: TextField, title: string, type = 'text', required = false, step?: string) {
    return <Field label={title} error={fields[name]}><input type={type} value={form[name]}
      onChange={e => change(name, e.target.value)} required={required} step={step}
      min={type === 'number' ? (name === 'amount' ? '0.01' : '0') : undefined}
      maxLength={type === 'text' ? (name === 'provider_name' ? 160 : 100) : undefined} /></Field>
  }
  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true); setError(''); setFields({})
    const optional = (value: string) => value.trim() || null
    const data: BillInput = {
      utility_type: form.utility_type, provider_name: form.provider_name.trim(), consumer_number: optional(form.consumer_number),
      billing_month: form.billing_month, billing_period_start: optional(form.billing_period_start),
      billing_period_end: optional(form.billing_period_end), issue_date: optional(form.issue_date), due_date: form.due_date,
      amount: form.amount, units_consumed: optional(form.units_consumed), previous_reading: optional(form.previous_reading),
      current_reading: optional(form.current_reading), status: form.status,
      payment_date: form.status === 'paid' ? optional(form.payment_date) : null, notes: optional(form.notes),
    }
    try {
      const saved = bill ? await billsApi.update(bill.id, data) : await billsApi.create(data)
      location.hash = '#/bills/' + saved.id
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save bill.')
      if (err instanceof ApiError) setFields(err.fields)
    } finally { setSaving(false) }
  }
  return <>
    <PageHeading eyebrow="BILL MANAGEMENT" title={bill ? 'Edit bill' : 'Add a bill'}
      description="Record the details from your utility bill." />
    <form className="form-panel" onSubmit={submit}>
      <h2>Bill information</h2>
      {error && <div className="notice error" role="alert">{error}</div>}
      <div className="form-grid">
        <Field label="Utility type" error={fields.utility_type}><select value={form.utility_type} onChange={e => change('utility_type', e.target.value)}>
          {categories.map(c => <option key={c} value={c}>{label(c)}</option>)}</select></Field>
        {input('provider_name', 'Provider name', 'text', true)}
        {input('consumer_number', 'Consumer number (optional)')}
        {input('billing_month', 'Billing month', 'month', true)}
        {input('issue_date', 'Issue date (optional)', 'date')}
        {input('due_date', 'Due date', 'date', true)}
        {input('amount', 'Amount (PKR)', 'number', true, '0.01')}
        <Field label="Payment status" error={fields.status}><select value={form.status} onChange={e => change('status', e.target.value)}>
          <option value="unpaid">Unpaid</option><option value="paid">Paid</option></select>
          <small>Overdue is calculated from the due date.</small></Field>
        {form.status === 'paid' && input('payment_date', 'Payment date (optional)', 'date')}
      </div>
      <details className="extra-fields" open={Boolean(fields.billing_period_start || fields.billing_period_end || fields.units_consumed || fields.previous_reading || fields.current_reading) || undefined}>
        <summary>Additional bill details</summary><div className="form-grid">
          {input('billing_period_start', 'Period start', 'date')}{input('billing_period_end', 'Period end', 'date')}
          {input('units_consumed', form.utility_type === 'electricity' ? 'Electricity consumed (kWh)' : 'Units consumed', 'number', false, '0.001')}
          {input('previous_reading', 'Previous reading', 'number', false, '0.001')}
          {input('current_reading', 'Current reading', 'number', false, '0.001')}
        </div></details>
      <Field label="Notes (optional)" error={fields.notes}><textarea value={form.notes} maxLength={4000} rows={3}
        onChange={e => change('notes', e.target.value)} /></Field>
      <div className="actions"><button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save bill'}</button>
        <a className="secondary" href={bill ? '#/bills/' + bill.id : '#/bills'}>Cancel</a></div>
    </form>
  </>
}

export function EditBill({ id }: { id: number }) {
  const load = useCallback((signal: AbortSignal) => billsApi.get(id, signal), [id])
  const resource = useResource(load)
  return <><ResourceState {...resource} retry={resource.reload} />
    {!resource.loading && !resource.error && resource.data && <BillForm key={id} bill={resource.data} />}</>
}
