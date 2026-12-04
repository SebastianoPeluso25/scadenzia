import type { RecurrenceId, Settings } from './types'

export const CATEGORIES = [
  { id: 'condominio', nome: 'Condominio', icona: '🏢', colore: '#7c5cff' },
  { id: 'luce', nome: 'Luce', icona: '💡', colore: '#f5a623' },
  { id: 'gas', nome: 'Gas', icona: '🔥', colore: '#ef6b4a' },
  { id: 'acqua', nome: 'Acqua', icona: '💧', colore: '#2f9be8' },
  { id: 'internet', nome: 'Telefono / Internet', icona: '📶', colore: '#16a394' },
  { id: 'rifiuti', nome: 'Rifiuti (TARI)', icona: '♻️', colore: '#5aa845' },
  { id: 'casa', nome: 'Affitto / Mutuo', icona: '🏠', colore: '#c0507a' },
  { id: 'assicurazione', nome: 'Assicurazione', icona: '🛡️', colore: '#4a6fd8' },
  { id: 'tasse', nome: 'Tasse / Imposte', icona: '🧾', colore: '#8a6d3b' },
  { id: 'altro', nome: 'Altro', icona: '📌', colore: '#7d8597' },
]

export const categoryById = (id: string) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]

export const HOUSE_COLORS = [
  '#4f46e5', '#e0435a', '#1f9d6b', '#d9820f', '#2f7de1', '#c0507a', '#16a394', '#7d5a3c',
]

export const HOUSE_ICONS = ['🏠', '🏢', '🏡', '🏖️', '🏔️', '🏘️', '🏚️', '🏬']

export const RECURRENCES: { id: RecurrenceId; nome: string; mesi: number }[] = [
  { id: 'nessuna', nome: 'Una tantum', mesi: 0 },
  { id: 'mensile', nome: 'Ogni mese', mesi: 1 },
  { id: 'bimestrale', nome: 'Ogni 2 mesi', mesi: 2 },
  { id: 'trimestrale', nome: 'Ogni 3 mesi', mesi: 3 },
  { id: 'quadrimestrale', nome: 'Ogni 4 mesi', mesi: 4 },
  { id: 'semestrale', nome: 'Ogni 6 mesi', mesi: 6 },
  { id: 'annuale', nome: 'Ogni anno', mesi: 12 },
]

export const recurrenceById = (id: string) =>
  RECURRENCES.find((r) => r.id === id) ?? RECURRENCES[0]

export const DEFAULT_SETTINGS: Settings = {
  notificheAttive: true,
  giorniPreavviso: 3,
  oraNotifica: 9,
  avvioAutomatico: true,
  riduciNellaBarra: true,
}
