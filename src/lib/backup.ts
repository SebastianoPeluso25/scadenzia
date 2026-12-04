import { normalizeData } from './data'
import { today } from './format'
import type { UserData } from './types'

export function exportBackup(data: UserData) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `scadenziario-backup-${today()}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function readBackup(file: File): Promise<UserData> {
  let raw: Partial<UserData>
  try {
    raw = JSON.parse(await file.text())
  } catch {
    throw new Error('il file non è un backup valido')
  }
  const valid =
    Array.isArray(raw?.bills) &&
    Array.isArray(raw?.houses) &&
    raw.bills.every((b) => b && typeof b.id === 'string' && typeof b.titolo === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.scadenza)) &&
    raw.houses.every((h) => h && typeof h.id === 'string' && typeof h.nome === 'string')
  if (!valid) throw new Error('il file non è un backup valido')
  return normalizeData(raw)
}
