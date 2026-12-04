import { emptyData, normalizeData } from './data'
import { storage } from './storage'
import type { UserData } from './types'

const dataKey = (userId: string) => `scadenzia:data:${userId}`
const notifiedKey = (userId: string) => `scadenzia:notified:${userId}`

export async function loadUserData(userId: string): Promise<UserData> {
  const raw = await storage.get<UserData>(dataKey(userId))
  return raw ? normalizeData(raw) : emptyData()
}

export const saveUserData = (userId: string, data: UserData) => storage.set(dataKey(userId), data)

/** Per ogni bolletta, l'ultimo giorno in cui è già stato mandato un avviso. */
export const loadNotified = async (userId: string) =>
  (await storage.get<Record<string, string>>(notifiedKey(userId))) ?? {}

export const saveNotified = (userId: string, notified: Record<string, string>) =>
  storage.set(notifiedKey(userId), notified)
