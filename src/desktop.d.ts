import type { Notice } from './lib/types'

export interface DesktopApi {
  storageGet(key: string): Promise<unknown>
  storageSet(key: string, value: unknown): Promise<void>
  openDataFolder(): Promise<void>
  notify(notice: Notice): Promise<boolean>
  applySystemSettings(settings: { avvioAutomatico?: boolean; riduciNellaBarra: boolean }): Promise<void>
  showWindow(): Promise<void>
  onNotificationClick(callback: () => void): () => void
}

declare global {
  interface Window {
    /** Presente solo nell'app desktop (Electron). */
    desktop?: DesktopApi
  }
}
