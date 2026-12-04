import { useState, type CSSProperties } from 'react'
import { billStatus, sumBills } from '../lib/bills'
import { categoryById } from '../lib/constants'
import { formatMoney, today, toISODate } from '../lib/format'
import type { Bill } from '../lib/types'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const currentMonth = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)

interface Props {
  bills: Bill[]
  onEdit: (bill: Bill) => void
  onNew: (date: string) => void
}

export function CalendarView({ bills, onEdit, onNew }: Props) {
  const [month, setMonth] = useState(currentMonth)
  const y = month.getFullYear()
  const m = month.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  const length = new Date(y, m + 1, 0).getDate()
  const cells: (string | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length }, (_, i) => toISODate(new Date(y, m, i + 1))),
  ]
  while (cells.length % 7) cells.push(null)

  const inMonth = bills.filter((b) => b.scadenza.startsWith(toISODate(month).slice(0, 7)))
  const move = (delta: number) => setMonth(new Date(y, m + delta, 1))

  return (
    <section>
      <div className="cal-head">
        <button className="btn" onClick={() => move(-1)} aria-label="Mese precedente">‹</button>
        <h2>{month.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</h2>
        <button className="btn" onClick={() => move(1)} aria-label="Mese successivo">›</button>
        <button className="btn ghost" onClick={() => setMonth(currentMonth())}>Oggi</button>
        <span className="spacer" />
        <span className="muted">Totale mese {formatMoney(sumBills(inMonth))} · da pagare {formatMoney(sumBills(inMonth.filter((b) => !b.pagata)))}</span>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((d) => (
          <div key={d} className="cal-dow">{d}</div>
        ))}
        {cells.map((date, i) => (
          <div
            key={i}
            className={`cal-cell ${date ? '' : 'out'} ${date === today() ? 'today' : ''}`}
            onDoubleClick={(e) => date && !(e.target as HTMLElement).closest('.cal-ev') && onNew(date)}
            title={date ? 'Doppio clic per aggiungere una scadenza' : ''}
          >
            {date && <div className="cal-day">{Number(date.slice(8))}</div>}
            {inMonth
              .filter((b) => b.scadenza === date)
              .map((b) => {
                const category = categoryById(b.categoria)
                const status = billStatus(b)
                return (
                  <button
                    key={b.id}
                    className={`cal-ev ${status.tipo}`}
                    style={{ '--c': category.colore } as CSSProperties}
                    onClick={() => onEdit(b)}
                    title={`${b.titolo} – ${status.testo}`}
                  >
                    {category.icona} {b.titolo}
                    {b.importo ? ` · ${formatMoney(b.importo)}` : ''}
                  </button>
                )
              })}
          </div>
        ))}
      </div>
    </section>
  )
}
