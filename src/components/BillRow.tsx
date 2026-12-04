import type { CSSProperties } from 'react'
import { billStatus } from '../lib/bills'
import { categoryById, recurrenceById } from '../lib/constants'
import { formatDate, formatMoney } from '../lib/format'
import type { Bill, House } from '../lib/types'

interface Props {
  bill: Bill
  house?: House
  onToggle: (bill: Bill) => void
  onEdit: (bill: Bill) => void
}

export function BillRow({ bill, house, onToggle, onEdit }: Props) {
  const category = categoryById(bill.categoria)
  const status = billStatus(bill)
  const recurrence = recurrenceById(bill.ricorrenza)
  const toggleLabel = bill.pagata ? 'Segna come da pagare' : 'Segna come pagata'

  return (
    <div className={`row ${status.tipo}`}>
      <button className={`check ${bill.pagata ? 'on' : ''}`} title={toggleLabel} aria-label={toggleLabel} onClick={() => onToggle(bill)}>
        {bill.pagata ? '✓' : ''}
      </button>
      <div className="row-icon" style={{ background: category.colore + '22', color: category.colore }}>{category.icona}</div>
      <button className="row-main" onClick={() => onEdit(bill)}>
        <div className="row-title">
          {bill.titolo}
          {recurrence.mesi > 0 && <span className="chip" title={recurrence.nome}>↻ {recurrence.nome.toLowerCase()}</span>}
          {house && (
            <span className="chip casa" style={{ '--hc': house.colore } as CSSProperties}>{house.icona} {house.nome}</span>
          )}
        </div>
        <div className="row-sub">
          {category.nome}
          {bill.fornitore && ` · ${bill.fornitore}`}
          {` · scadenza ${formatDate(bill.scadenza)}`}
          {bill.pagata && bill.dataPagamento && ` · pagata il ${formatDate(bill.dataPagamento)}`}
        </div>
      </button>
      <div className="row-right" onClick={() => onEdit(bill)}>
        <div className="row-amount">{bill.importo !== '' && bill.importo != null ? formatMoney(bill.importo) : '—'}</div>
        <span className={`status ${status.tipo}`}>{status.testo}</span>
      </div>
    </div>
  )
}
