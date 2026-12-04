import { recurrenceById } from './constants'
import { addMonths, daysUntil, formatMoney, newId } from './format'
import type { Bill, House, Notice } from './types'

export type StatusKind = 'pagata' | 'scaduta' | 'oggi' | 'presto' | 'futura'

export const sumBills = (bills: Bill[]) => bills.reduce((tot, b) => tot + Number(b.importo || 0), 0)

export function billStatus(bill: Bill): { tipo: StatusKind; testo: string } {
  if (bill.pagata) return { tipo: 'pagata', testo: 'Pagata' }
  const days = daysUntil(bill.scadenza)
  if (days < 0) return { tipo: 'scaduta', testo: `Scaduta da ${-days} ${days === -1 ? 'giorno' : 'giorni'}` }
  if (days === 0) return { tipo: 'oggi', testo: 'Scade oggi' }
  if (days === 1) return { tipo: 'presto', testo: 'Scade domani' }
  return { tipo: days <= 7 ? 'presto' : 'futura', testo: `Tra ${days} giorni` }
}

/** Bollette non pagate che rientrano nel preavviso, escluse le case con avvisi disattivati. */
export function dueBills(bills: Bill[], noticeDays: number, houses: House[]) {
  const muted = new Set(houses.filter((h) => !h.avvisi).map((h) => h.id))
  return bills
    .filter((b) => !b.pagata && !muted.has(b.casaId) && daysUntil(b.scadenza) <= noticeDays)
    .sort((a, b) => a.scadenza.localeCompare(b.scadenza))
}

function noticeLine(bill: Bill, house?: House) {
  const days = daysUntil(bill.scadenza)
  const when =
    days < 0 ? `scaduta da ${-days} ${days === -1 ? 'giorno' : 'giorni'}`
    : days === 0 ? 'scade oggi'
    : days === 1 ? 'scade domani'
    : `scade tra ${days} giorni`
  const prefix = house ? `${house.nome} · ` : ''
  const amount = bill.importo ? ` (${formatMoney(bill.importo)})` : ''
  return `${prefix}${bill.titolo}${amount}: ${when}`
}

export function buildNotice(due: Bill[], houses: House[]): Notice {
  const houseOf = (b: Bill) => (houses.length > 1 ? houses.find((h) => h.id === b.casaId) : undefined)
  return {
    titolo: due.length === 1 ? 'Bolletta da pagare' : `${due.length} bollette da pagare`,
    righe: due.slice(0, 4).map((b) => noticeLine(b, houseOf(b))),
    altre: Math.max(0, due.length - 4),
  }
}

/** Se la bolletta pagata è ricorrente, aggiunge la scadenza successiva (una sola volta). */
export function withNextOccurrence(bills: Bill[], paid: Bill): Bill[] {
  const { mesi } = recurrenceById(paid.ricorrenza)
  if (!mesi || paid.prossimaCreata) return bills
  const nextDate = addMonths(paid.scadenza, mesi)
  if (paid.fineRicorrenza && nextDate > paid.fineRicorrenza) return bills
  const series = paid.serie || paid.id
  if (bills.some((b) => b.serie === series && b.scadenza === nextDate)) return bills
  const next: Bill = {
    ...paid,
    id: newId(),
    serie: series,
    scadenza: nextDate,
    pagata: false,
    dataPagamento: '',
    prossimaCreata: false,
    creataIl: new Date().toISOString(),
  }
  return bills.map((b) => (b.id === paid.id ? { ...b, serie: series, prossimaCreata: true } : b)).concat(next)
}
