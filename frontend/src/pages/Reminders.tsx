import { useCallback, useState, type FormEvent } from 'react'
import { ApiError, billsApi, remindersApi, today, type Bill, type Reminder, type ReminderInput } from '../api/bills'
import { ConfirmDialog, EmptyState, Field, PageHeading, ResourceState, StatusBadge } from '../components/Workspace'
import { useResource } from '../hooks/useResource'

async function allBills(signal: AbortSignal): Promise<Bill[]> {
  const items: Bill[] = []
  let page = 1
  while (true) {
    const result = await billsApi.list(new URLSearchParams({ page: String(page), page_size: '100' }), signal)
    items.push(...result.items)
    if (!result.items.length || items.length >= result.total) return items
    page++
  }
}

function ReminderForm({ reminder, bills, onSaved, onCancel }: {
  reminder: Reminder | null; bills: Bill[]; onSaved: () => void; onCancel: () => void
}) {
  const [title, setTitle] = useState(reminder?.title ?? '')
  const [description, setDescription] = useState(reminder?.description ?? '')
  const [date, setDate] = useState(reminder?.reminder_date ?? today())
  const [billId, setBillId] = useState(reminder?.bill_id?.toString() ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true); setError('')
    const input: ReminderInput = { title: title.trim(), description: description.trim() || null,
      reminder_date: date, bill_id: billId ? Number(billId) : null, is_completed: reminder?.is_completed ?? false }
    try {
      if (reminder) await remindersApi.update(reminder.id, input)
      else await remindersApi.create(input)
      onSaved()
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : 'Unable to save reminder.')
    } finally { setSaving(false) }
  }
  return <form className="form-panel" onSubmit={submit}>
    <h2>{reminder ? 'Edit reminder' : 'New reminder'}</h2>
    {error && <div className="notice error" role="alert">{error}</div>}
    <div className="form-grid">
      <Field label="Title"><input required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} /></Field>
      <Field label="Reminder date"><input required type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
      <Field label="Linked bill (optional)"><select value={billId} onChange={e => setBillId(e.target.value)}>
        <option value="">No linked bill</option>{bills.map(bill => <option key={bill.id} value={bill.id}>
          {bill.provider_name} · {bill.billing_month} · #{bill.id}</option>)}</select></Field>
    </div>
    <Field label="Description (optional)"><textarea rows={3} maxLength={4000} value={description} onChange={e => setDescription(e.target.value)} /></Field>
    <div className="actions"><button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save reminder'}</button>
      <button className="secondary" type="button" onClick={onCancel}>Cancel</button></div>
  </form>
}

export function Reminders() {
  const load = useCallback(async (signal: AbortSignal) => {
    const [reminders, bills] = await Promise.all([remindersApi.list(signal), allBills(signal)])
    return { reminders, bills }
  }, [])
  const resource = useResource(load)
  const [editing, setEditing] = useState<Reminder | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Reminder | null>(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)
  async function toggle(reminder: Reminder) {
    setBusyId(reminder.id); setError('')
    const { title, description, reminder_date, bill_id } = reminder
    try {
      await remindersApi.update(reminder.id, { title, description, reminder_date, bill_id, is_completed: !reminder.is_completed })
      resource.reload()
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update reminder.') }
    finally { setBusyId(null) }
  }
  return <>
    <PageHeading eyebrow="PAYMENT PLANNING" title="Reminders" description="Keep track of upcoming payment reminders."
      action={<button className="primary" onClick={() => setEditing('new')}>+ Add reminder</button>} />
    <ResourceState {...resource} retry={resource.reload} />
    {error && <div className="notice error" role="alert">{error}</div>}
    {!resource.loading && !resource.error && resource.data && <>
      {editing && <ReminderForm key={editing === 'new' ? 'new' : editing.id} reminder={editing === 'new' ? null : editing}
        bills={resource.data.bills} onCancel={() => setEditing(null)}
        onSaved={() => { setEditing(null); resource.reload() }} />}
      {!resource.data.reminders.length && !editing ? <EmptyState title="No reminders yet"
        description="Create a reminder for a bill or a date you want to track."
        action={<button className="primary" onClick={() => setEditing('new')}>Add reminder</button>} />
        : <div className="reminder-list">{resource.data.reminders.map(reminder => <article className="reminder-card" key={reminder.id}>
          <div><div className="detail-title"><h3>{reminder.title}</h3><StatusBadge status={reminder.is_completed ? 'completed' : reminder.reminder_date < today() ? 'overdue' : 'pending'} /></div>
            <p>{reminder.reminder_date}{reminder.bill_id ? ' · Bill #' + reminder.bill_id : ''}</p>
            {reminder.description && <p>{reminder.description}</p>}</div>
          <div className="row-actions"><button disabled={busyId === reminder.id} onClick={() => toggle(reminder)}>
            {reminder.is_completed ? 'Reopen' : 'Complete'}</button>
            <button onClick={() => setEditing(reminder)}>Edit</button><button onClick={() => setDeleting(reminder)}>Delete</button></div>
        </article>)}</div>}
    </>}
    {deleting && <ConfirmDialog title="Delete reminder?" description={`Delete “${deleting.title}”?`}
      onCancel={() => setDeleting(null)} onConfirm={async () => { await remindersApi.remove(deleting.id); resource.reload() }} />}
  </>
}
