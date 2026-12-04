import { DEFAULT_SETTINGS, HOUSE_COLORS } from './constants'
import { toISODate } from './format'
import type { Bill, House, UserData } from './types'

const mainHouse = (): House => ({
  id: 'casa-principale',
  nome: 'Casa principale',
  indirizzo: '',
  icona: '🏠',
  colore: HOUSE_COLORS[0],
  avvisi: true,
})

/** Rende coerenti dati salvati o importati: almeno una casa e nessuna bolletta orfana. */
export function normalizeData(raw: Partial<UserData> | null | undefined): UserData {
  const houses = Array.isArray(raw?.houses) && raw.houses.length ? raw.houses : [mainHouse()]
  const ids = new Set(houses.map((h) => h.id))
  const bills = (Array.isArray(raw?.bills) ? raw.bills : []).map((b) =>
    ids.has(b.casaId) ? b : { ...b, casaId: houses[0].id },
  )
  return { houses, bills, settings: { ...DEFAULT_SETTINGS, ...raw?.settings } }
}

export const emptyData = () => normalizeData(null)

export function sampleData(): UserData {
  const inDays = (n: number) => {
    const d = new Date()
    d.setDate(d.getDate() + n)
    return toISODate(d)
  }
  const bill = (
    id: string, casaId: string, titolo: string, categoria: string, fornitore: string,
    importo: number, giorni: number, ricorrenza: Bill['ricorrenza'], extra: Partial<Bill> = {},
  ): Bill => ({
    id, casaId, titolo, categoria, fornitore, importo, ricorrenza,
    scadenza: inDays(giorni), pagata: false, ...extra,
  })
  const paid = (giorni: number) => ({ pagata: true, dataPagamento: inDays(giorni), prossimaCreata: true })

  return normalizeData({
    houses: [
      { id: 'casa-roma', nome: 'Casa via Roma', indirizzo: 'Via Roma 12, Milano', icona: '🏢', colore: '#4f46e5', avvisi: true },
      { id: 'casa-mare', nome: 'Casa al mare', indirizzo: 'Lungomare 4, Rimini', icona: '🏖️', colore: '#16a394', avvisi: true },
    ],
    bills: [
      bill('es1', 'casa-roma', 'Rata condominio 4° trimestre', 'condominio', 'Studio Amm. Rossi', 320, 2, 'trimestrale', { note: 'Bonifico IBAN IT60 X054 2811 1010 0000 0123 456' }),
      bill('es2', 'casa-roma', 'Bolletta luce', 'luce', 'Enel Energia', 78.4, -3, 'bimestrale'),
      bill('es3', 'casa-mare', 'Bolletta gas', 'gas', 'Eni Plenitude', 112.6, 12, 'bimestrale'),
      bill('es4', 'casa-roma', 'Fibra casa', 'internet', 'Fastweb', 29.95, 20, 'mensile'),
      bill('es9', 'casa-mare', 'Spese condominiali residence', 'condominio', 'Amm. Bianchi', 410, 5, 'semestrale'),
      bill('es10', 'casa-mare', 'Bolletta luce', 'luce', 'Hera', 36.9, 26, 'bimestrale'),
      bill('es5', 'casa-mare', 'TARI 2ª rata', 'rifiuti', 'Comune', 145, 40, 'nessuna'),
      bill('es6', 'casa-mare', 'Acqua 3° trimestre', 'acqua', 'Acquedotto', 54.2, -18, 'trimestrale', paid(-20)),
      bill('es7', 'casa-roma', 'Fibra casa', 'internet', 'Fastweb', 29.95, -10, 'mensile', paid(-11)),
      bill('es8', 'casa-roma', 'Rata condominio 3° trimestre', 'condominio', 'Studio Amm. Rossi', 320, -60, 'trimestrale', paid(-62)),
    ],
  })
}
