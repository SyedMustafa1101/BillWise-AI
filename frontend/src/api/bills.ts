export const categories = ['electricity', 'gas', 'water', 'internet', 'mobile', 'other'] as const
export type UtilityType = typeof categories[number]
export type BillStatus = 'paid' | 'unpaid' | 'overdue'

export interface BillInput {
  utility_type: UtilityType
  provider_name: string
  consumer_number: string | null
  billing_month: string
  billing_period_start: string | null
  billing_period_end: string | null
  issue_date: string | null
  due_date: string
  amount: string
  units_consumed: string | null
  previous_reading: string | null
  current_reading: string | null
  status: BillStatus
  payment_date: string | null
  notes: string | null
}

export interface Bill extends BillInput {
  id: number
  user_id: number | null
  created_at: string
  updated_at: string
}

export interface BillPage {
  items: Bill[]
  total: number
  page: number
  page_size: number
}

export interface BillSummary {
  total_bills: number
  paid_amount: string
  unpaid_amount: string
  overdue_amount: string
}

export interface ReminderInput {
  bill_id: number | null
  title: string
  description: string | null
  reminder_date: string
  is_completed: boolean
}

export interface Reminder extends ReminderInput {
  id: number
  user_id: number | null
  created_at: string
}

export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message)
  }
}

const base = (import.meta.env.VITE_BILL_API_BASE_URL || '/api').replace(/\/$/, '')

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(base + path, {
    ...options,
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail = body?.detail
    if (Array.isArray(detail)) {
      const fields: Record<string, string> = {}
      for (const error of detail) {
        const key = Array.isArray(error.loc) ? String(error.loc.at(-1)) : 'form'
        fields[key] = String(error.msg).replace(/^Value error, /, '')
      }
      throw new ApiError(Object.values(fields).join(' '), fields)
    }
    throw new ApiError(typeof detail === 'string' ? detail : 'The request could not be completed.')
  }
  return response.status === 204 ? undefined as T : await response.json() as T
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) })

export const billsApi = {
  list: (params: URLSearchParams, signal?: AbortSignal) => request<BillPage>('/bills?' + params, { signal }),
  get: (id: number, signal?: AbortSignal) => request<Bill>('/bills/' + id, { signal }),
  summary: (signal?: AbortSignal) => request<BillSummary>('/bills/summary', { signal }),
  create: (data: BillInput) => request<Bill>('/bills', json('POST', data)),
  update: (id: number, data: BillInput) => request<Bill>('/bills/' + id, json('PUT', data)),
  remove: (id: number) => request<void>('/bills/' + id, { method: 'DELETE' }),
}

export const remindersApi = {
  list: (signal?: AbortSignal) => request<Reminder[]>('/reminders', { signal }),
  create: (data: ReminderInput) => request<Reminder>('/reminders', json('POST', data)),
  update: (id: number, data: ReminderInput) => request<Reminder>('/reminders/' + id, json('PUT', data)),
  remove: (id: number) => request<void>('/reminders/' + id, { method: 'DELETE' }),
}

export function label(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function money(value: string): string {
  return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 2 }).format(Number(value))
}

export function today(): string {
  const date = new Date()
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function billInput(bill: Bill): BillInput {
  const { utility_type, provider_name, consumer_number, billing_month, billing_period_start, billing_period_end,
    issue_date, due_date, amount, units_consumed, previous_reading, current_reading, status, payment_date, notes } = bill
  return { utility_type, provider_name, consumer_number, billing_month, billing_period_start, billing_period_end,
    issue_date, due_date, amount, units_consumed, previous_reading, current_reading, status, payment_date, notes }
}
