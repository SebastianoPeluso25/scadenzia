export const VIEWS = [
  { id: 'dapagare', nome: 'Da pagare', icona: '⏳' },
  { id: 'calendario', nome: 'Calendario', icona: '📅' },
  { id: 'pagate', nome: 'Pagate', icona: '✅' },
  { id: 'tutte', nome: 'Tutte', icona: '📋' },
  { id: 'impostazioni', nome: 'Impostazioni', icona: '⚙️' },
] as const

export type ViewId = (typeof VIEWS)[number]['id']
