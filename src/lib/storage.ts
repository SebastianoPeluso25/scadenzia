/** Archivio chiave/valore: file su disco nell'app desktop, localStorage nel browser. */
export const storage = {
  async get<T>(key: string): Promise<T | null> {
    if (window.desktop) return ((await window.desktop.storageGet(key)) as T) ?? null
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  },
  async set(key: string, value: unknown): Promise<void> {
    if (window.desktop) await window.desktop.storageSet(key, value)
    else localStorage.setItem(key, JSON.stringify(value))
  },
}
