export type RecurrenceId =
  | 'nessuna'
  | 'mensile'
  | 'bimestrale'
  | 'trimestrale'
  | 'quadrimestrale'
  | 'semestrale'
  | 'annuale'

export interface Bill {
  id: string
  casaId: string
  titolo: string
  categoria: string
  fornitore: string
  importo: number | ''
  scadenza: string
  ricorrenza: RecurrenceId
  fineRicorrenza?: string
  pagata: boolean
  dataPagamento?: string
  note?: string
  serie?: string
  prossimaCreata?: boolean
  creataIl?: string
}

export interface House {
  id: string
  nome: string
  indirizzo: string
  note?: string
  icona: string
  colore: string
  avvisi: boolean
}

export interface Settings {
  notificheAttive: boolean
  giorniPreavviso: number
  oraNotifica: number
  avvioAutomatico: boolean
  riduciNellaBarra: boolean
}

export interface UserData {
  bills: Bill[]
  houses: House[]
  settings: Settings
}

export interface Notice {
  titolo: string
  righe: string[]
  altre?: number
}
