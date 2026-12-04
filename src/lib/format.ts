const pad = (n: number) => String(n).padStart(2, '0')

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const today = () => toISODate(new Date())

export const parseISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function daysUntil(iso: string) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((parseISODate(iso).getTime() - start.getTime()) / 86_400_000)
}

export function addMonths(iso: string, months: number) {
  const from = parseISODate(iso)
  const target = new Date(from.getFullYear(), from.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(from.getDate(), lastDay))
  return toISODate(target)
}

export const formatDate = (
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
) => (iso ? parseISODate(iso).toLocaleDateString('it-IT', options) : '')

export const formatMoney = (value: number | '' | undefined) =>
  Number(value || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })

export const newId = () => crypto.randomUUID()
