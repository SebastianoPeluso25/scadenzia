import { formatMoney } from '../lib/format'

interface Props {
  tone: 'danger' | 'warn' | 'info' | 'ok'
  label: string
  count: number
  total: number
  onClick: () => void
}

export function StatCard({ tone, label, count, total, onClick }: Props) {
  return (
    <button className={`stat ${tone}`} onClick={onClick}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{formatMoney(total)}</div>
      <div className="stat-sub">{count} {count === 1 ? 'bolletta' : 'bollette'}</div>
    </button>
  )
}
