import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { compactMoney, type CategoryPoint, type ConsumptionPoint, type Point } from '../api/analytics'
import { label, money } from '../api/bills'

type TipProps = { active?: boolean; label?: string | number; payload?: readonly { name?: string; value?: string | number; color?: string }[] }
function ChartTip({ active, payload, label: title, unit }: TipProps & { unit: 'PKR' | 'kWh' }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{title}</strong>{payload.map((item, i) =>
    <div key={i}><i style={{ background: item.color }} />{item.name}: {unit === 'PKR' ? money(String(item.value)) : String(item.value) + ' kWh'}</div>)}</div>
}
const axis = { tick: { fill: '#66647c', fontSize: 12 }, axisLine: false, tickLine: false }
export function SpendingChart({ points, mode }: { points: Point[]; mode: 'month' | 'year' }) {
  const data = points.map(p => ({ period: p.period, Paid: Number(p.paid_amount), Unpaid: Number(p.unpaid_amount), Overdue: Number(p.overdue_amount) }))
  if (!data.length) return <div className="chart-empty">No bills in this period. Add records to see spending trends.</div>
  return <div className="chart-frame" role="img" aria-label={mode === 'month' ? 'Monthly spending by payment status' : 'Yearly spending by payment status'}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 18, right: 12, bottom: 4, left: 0 }}>
        <defs><linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7447ff" stopOpacity={0.35} /><stop offset="100%" stopColor="#7447ff" stopOpacity={0.02} /></linearGradient></defs>
        <CartesianGrid stroke="#e4e0f0" vertical={false} strokeDasharray="3 5" />
        <XAxis dataKey="period" {...axis} minTickGap={22} />
        <YAxis {...axis} width={76} tickFormatter={v => compactMoney(Number(v))} />
        <Tooltip content={<ChartTip unit="PKR" />} />
        <Area type="linear" dataKey="Paid" stroke="#7447ff" strokeWidth={2.5} fill="url(#paidFill)" dot={data.length === 1 ? { r: 4 } : false} />
        <Area type="linear" dataKey="Unpaid" stroke="#009bb8" strokeWidth={2} fill="#00d9ff" fillOpacity={0.12} dot={data.length === 1 ? { r: 4 } : false} />
        <Area type="linear" dataKey="Overdue" stroke="#e34f70" strokeWidth={2} fill="#ff5b78" fillOpacity={0.1} dot={data.length === 1 ? { r: 4 } : false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
}
export function CategoryChart({ points }: { points: CategoryPoint[] }) {
  const data = points.map(p => ({ category: label(p.category), Billed: Number(p.billed_amount) }))
  if (!data.length) return <div className="chart-empty">No utility categories recorded.</div>
  return <div className="chart-frame category-chart" role="img" aria-label="Billed amount by utility category">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 18, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#e4e0f0" horizontal={false} strokeDasharray="3 5" />
        <XAxis type="number" {...axis} tickFormatter={v => compactMoney(Number(v))} />
        <YAxis type="category" dataKey="category" {...axis} width={84} />
        <Tooltip content={<ChartTip unit="PKR" />} />
        <Bar dataKey="Billed" fill="#7447ff" radius={[0, 7, 7, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  </div>
}
export function ConsumptionChart({ points }: { points: ConsumptionPoint[] }) {
  const data = points.map(p => ({ period: p.period, Electricity: Number(p.electricity_kwh) }))
  if (!data.length) return <div className="chart-empty">No electricity consumption readings recorded. Bill amounts and kWh are tracked separately.</div>
  return <div className="chart-frame" role="img" aria-label="Recorded electricity consumption in kilowatt-hours">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 18, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid stroke="#e4e0f0" vertical={false} strokeDasharray="3 5" />
        <XAxis dataKey="period" {...axis} minTickGap={22} />
        <YAxis {...axis} width={60} />
        <Tooltip content={<ChartTip unit="kWh" />} />
        <Line dataKey="Electricity" type="linear" stroke="#009bb8" strokeWidth={3} dot={{ r: 3, fill: '#009bb8' }} />
      </LineChart>
    </ResponsiveContainer>
  </div>
}
