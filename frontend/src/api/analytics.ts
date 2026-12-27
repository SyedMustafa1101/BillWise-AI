import { request, type Bill } from './bills'
export interface Metrics {
  bill_count: number
  billed_amount: string
  paid_amount: string
  unpaid_amount: string
  overdue_amount: string
  electricity_kwh: string | null
  reading_count: number
}
export interface Point extends Metrics { period: string }
export interface CategoryPoint extends Metrics { category: string }
export interface Overview extends Metrics {
  first_month: string | null
  last_month: string | null
  observed_months: number
  recent: Bill[]
}
export interface ConsumptionPoint { period: string; electricity_kwh: string; reading_count: number }
export interface Comparison {
  period: 'month' | 'year'
  current_label: string | null
  previous_label: string | null
  current: Point | null
  previous: Point | null
  change: string | null
  change_percent: string | null
  reason: string | null
}
export function rangeQuery(start: string, end: string) {
  const q = new URLSearchParams()
  if (start) q.set('start', start)
  if (end) q.set('end', end)
  return q.toString()
}
export const analyticsApi = {
  overview: (q = '', signal?: AbortSignal) => request<Overview>('/analytics/overview?' + q, { signal }),
  monthly: (q: string, signal?: AbortSignal) => request<Point[]>('/analytics/monthly?' + q, { signal }),
  yearly: (q: string, signal?: AbortSignal) => request<Point[]>('/analytics/yearly?' + q, { signal }),
  categories: (q: string, signal?: AbortSignal) => request<CategoryPoint[]>('/analytics/categories?' + q, { signal }),
  consumption: (q: string, signal?: AbortSignal) => request<ConsumptionPoint[]>('/analytics/consumption?' + q, { signal }),
  comparison: (period: 'month' | 'year', anchor: string, signal?: AbortSignal) =>
    request<Comparison>('/analytics/comparison?' + new URLSearchParams({ period, anchor }), { signal }),
  exportUrl: (q: string) => (import.meta.env.VITE_BILL_API_BASE_URL || '/api').replace(/\/$/, '') + '/analytics/export.csv?' + q,
}
export function compactMoney(value: number) {
  return 'PKR ' + new Intl.NumberFormat('en-PK', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}
