import { sumBills } from '../lib/bills'
import { daysUntil, formatDate, formatMoney } from '../lib/format'
import type { Bill, House } from '../lib/types'
import { BillRow } from './BillRow'

interface ListProps {
  bills: Bill[]
  onToggle: (bill: Bill) => void
  onEdit: (bill: Bill) => void
  houseOf?: (bill: Bill) => House | undefined
}

function Rows({ bills, houseOf, onToggle, onEdit }: ListProps) {
  return (
    <div className="list">
      {bills.map((b) => (
        <BillRow key={b.id} bill={b} house={houseOf?.(b)} onToggle={onToggle} onEdit={onEdit} />
      ))}
    </div>
  )
}

function Group({ title, ...props }: ListProps & { title: string }) {
  return (
    <section className="group">
      <h2>{title} <span className="muted">· {formatMoney(sumBills(props.bills))}</span></h2>
      <Rows {...props} />
    </section>
  )
}

export function ToPayList({ bills, onNew, ...props }: ListProps & { onNew: () => void }) {
  const unpaid = bills.filter((b) => !b.pagata).sort((a, b) => a.scadenza.localeCompare(b.scadenza))
  if (!unpaid.length) {
    return (
      <div className="empty">
        <div className="empty-icon">🎉</div>
        <h3>Nessuna bolletta da pagare</h3>
        <p>Aggiungi una nuova scadenza per ricevere un avviso prima che scada.</p>
        <button className="btn primary" onClick={onNew}>+ Nuova scadenza</button>
      </div>
    )
  }
  const between = (min: number, max: number) =>
    unpaid.filter((b) => {
      const d = daysUntil(b.scadenza)
      return d >= min && d <= max
    })
  const groups = [
    { title: 'Scadute', items: between(-Infinity, -1) },
    { title: 'Prossimi 7 giorni', items: between(0, 7) },
    { title: 'Prossimi 30 giorni', items: between(8, 30) },
    { title: 'Più avanti', items: between(31, Infinity) },
  ]
  return groups.filter((g) => g.items.length).map((g) => <Group key={g.title} {...props} title={g.title} bills={g.items} />)
}

export function PaidList({ bills, ...props }: ListProps) {
  const paidOn = (b: Bill) => b.dataPagamento || b.scadenza
  const paid = bills.filter((b) => b.pagata).sort((a, b) => paidOn(b).localeCompare(paidOn(a)))
  if (!paid.length) {
    return (
      <div className="empty">
        <div className="empty-icon">🗂️</div>
        <h3>Nessuna bolletta pagata</h3>
        <p>Le bollette segnate come pagate compariranno qui.</p>
      </div>
    )
  }
  const months = [...new Set(paid.map((b) => paidOn(b).slice(0, 7)))]
  return months.map((m) => (
    <Group key={m} {...props} title={formatDate(`${m}-01`, { month: 'long', year: 'numeric' })} bills={paid.filter((b) => paidOn(b).startsWith(m))} />
  ))
}

export function AllList({ bills, ...props }: ListProps) {
  if (!bills.length) {
    return (
      <div className="empty">
        <div className="empty-icon">📭</div>
        <h3>Nessuna scadenza</h3>
      </div>
    )
  }
  return <Rows {...props} bills={[...bills].sort((a, b) => b.scadenza.localeCompare(a.scadenza))} />
}
