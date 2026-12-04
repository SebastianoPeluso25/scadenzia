import { useCallback, useEffect, useRef, useState } from 'react'
import { buildNotice, dueBills } from '../lib/bills'
import { today } from '../lib/format'
import type { Notice, UserData } from '../lib/types'
import { loadNotified, saveNotified } from '../lib/userData'

const APP_NAME = 'Scadenziario Bollette'

export function useNotifications(userId: string, data: UserData | null) {
  const [inApp, setInApp] = useState<Notice | null>(null)
  const latest = useRef(data)
  const busy = useRef(false)

  useEffect(() => {
    latest.current = data
  }, [data])

  /** Notifica di sistema nell'app desktop, riquadro in basso a destra nel browser. */
  const show = useCallback(async (notice: Notice) => {
    if (window.desktop) return window.desktop.notify(notice)
    setInApp(notice)
    return true
  }, [])

  const autoCheck = useCallback(async () => {
    const current = latest.current
    if (!current || busy.current) return
    const { settings, bills, houses } = current
    if (!settings.notificheAttive || new Date().getHours() < settings.oraNotifica) return
    busy.current = true
    try {
      const notified = await loadNotified(userId)
      const day = today()
      const due = dueBills(bills, settings.giorniPreavviso, houses).filter((b) => notified[b.id] !== day)
      if (due.length && (await show(buildNotice(due, houses)))) {
        for (const b of due) notified[b.id] = day
        await saveNotified(userId, notified)
      }
    } finally {
      busy.current = false
    }
  }, [userId, show])

  const loaded = data !== null
  useEffect(() => {
    if (!loaded) return
    const first = setTimeout(autoCheck, 1200)
    const every = setInterval(autoCheck, 60_000)
    return () => {
      clearTimeout(first)
      clearInterval(every)
    }
  }, [loaded, autoCheck])

  useEffect(() => {
    if (!inApp) return
    const timer = setTimeout(() => setInApp(null), 9000)
    return () => clearTimeout(timer)
  }, [inApp])

  const checkNow = async () => {
    if (!data) return
    const due = data.settings.notificheAttive ? dueBills(data.bills, data.settings.giorniPreavviso, data.houses) : []
    await show(due.length ? buildNotice(due, data.houses) : { titolo: APP_NAME, righe: ['Nessuna bolletta in scadenza. Tutto in ordine!'] })
  }

  const test = () =>
    show({ titolo: APP_NAME, righe: ['Le notifiche funzionano! Riceverai un avviso prima di ogni scadenza.'] })

  return { inApp, dismiss: () => setInApp(null), checkNow, test }
}
