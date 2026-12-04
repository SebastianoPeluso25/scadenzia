import { useEffect, useRef, useState } from 'react'
import { useNotifications } from '../hooks/useNotifications'
import type { User } from '../lib/auth'
import { billStatus, sumBills, withNextOccurrence } from '../lib/bills'
import { CATEGORIES, HOUSE_COLORS, recurrenceById } from '../lib/constants'
import { addMonths, daysUntil, formatDate, newId, today } from '../lib/format'
import type { Bill, House, UserData } from '../lib/types'
import { loadUserData, saveUserData } from '../lib/userData'
import { AllList, PaidList, ToPayList } from './BillLists'
import { BillModal } from './BillModal'
import { CalendarView } from './CalendarView'
import { HouseModal } from './HouseModal'
import { NoticeToast } from './NoticeToast'
import { SettingsView } from './SettingsView'
import { Sidebar } from './Sidebar'
import { StatCard } from './StatCard'
import { VIEWS, type ViewId } from './views'

interface Props {
  user: User
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: Props) {
  const [data, setData] = useState<UserData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [houseId, setHouseId] = useState('')
  const [view, setView] = useState<ViewId>('dapagare')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [editingBill, setEditingBill] = useState<Partial<Bill> | null>(null)
  const [editingHouse, setEditingHouse] = useState<Partial<House> | null>(null)
  const [message, setMessage] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const notifications = useNotifications(user.id, data)

  useEffect(() => {
    loadUserData(user.id).then(setData, (e: Error) => setLoadError(e.message))
  }, [user.id])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [message])

  const autoStart = data?.settings.avvioAutomatico
  const toTray = data?.settings.riduciNellaBarra
  useEffect(() => {
    if (autoStart === undefined || toTray === undefined) return
    window.desktop?.applySystemSettings({ avvioAutomatico: autoStart, riduciNellaBarra: toTray })
  }, [autoStart, toTray])

  useEffect(() => window.desktop?.onNotificationClick(() => setView('dapagare')), [])

  const modalOpen = editingBill !== null || editingHouse !== null
  const firstHouse = data?.houses[0]?.id

  // Scorciatoie da tastiera
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || modalOpen || !firstHouse) return
      const key = e.key.toLowerCase()
      const target = VIEWS[Number(key) - 1]
      if (key === 'n') setEditingBill({ casaId: houseId || firstHouse })
      else if (key === 'f') {
        if (view === 'calendario' || view === 'impostazioni') setView('tutte')
        setTimeout(() => searchRef.current?.focus())
      } else if (target) setView(target.id)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalOpen, firstHouse, houseId, view])

  if (loadError) {
    return (
      <div className="loading">
        <p>Impossibile leggere i dati: {loadError}</p>
        <button className="btn" onClick={onLogout}>Esci</button>
      </div>
    )
  }
  if (!data) return <div className="loading">Caricamento…</div>
  const { bills, houses, settings } = data

  const commit = (changes: Partial<UserData>, text: string) => {
    const next = { ...data, ...changes }
    setData(next)
    setMessage(text)
    saveUserData(user.id, next).catch((e: Error) => setMessage(`Salvataggio non riuscito: ${e.message}`))
  }

  const newBill = (preset: Partial<Bill> = {}) => setEditingBill({ casaId: houseId || houses[0].id, ...preset })

  const saveBill = (bill: Bill) => {
    const exists = bills.some((b) => b.id === bill.id)
    const saved = exists ? bill : { ...bill, id: newId(), creataIl: new Date().toISOString() }
    let next = exists ? bills.map((b) => (b.id === saved.id ? saved : b)) : [...bills, saved]
    if (saved.pagata) next = withNextOccurrence(next, saved)
    commit({ bills: next }, 'Scadenza salvata')
    setEditingBill(null)
  }

  const togglePaid = (bill: Bill) => {
    if (bill.pagata) {
      commit({ bills: bills.map((b) => (b.id === bill.id ? { ...b, pagata: false, dataPagamento: '' } : b)) }, 'Segnata come da pagare')
      return
    }
    const paid = { ...bill, pagata: true, dataPagamento: today() }
    const next = withNextOccurrence(bills.map((b) => (b.id === bill.id ? paid : b)), paid)
    const { mesi } = recurrenceById(bill.ricorrenza)
    const created = next.length > bills.length
    commit({ bills: next }, created ? `Pagata! Prossima scadenza: ${formatDate(addMonths(bill.scadenza, mesi))}` : 'Segnata come pagata')
  }

  const deleteBill = (id: string) => {
    commit({ bills: bills.filter((b) => b.id !== id) }, 'Scadenza eliminata')
    setEditingBill(null)
  }

  const saveHouse = (house: House) => {
    const exists = houses.some((h) => h.id === house.id)
    const saved = exists ? house : { ...house, id: newId() }
    commit(
      { houses: exists ? houses.map((h) => (h.id === saved.id ? saved : h)) : [...houses, saved] },
      exists ? 'Abitazione salvata' : `Abitazione "${saved.nome}" creata`,
    )
    if (!exists) setHouseId(saved.id)
    setEditingHouse(null)
  }

  const deleteHouse = (id: string) => {
    commit({ houses: houses.filter((h) => h.id !== id), bills: bills.filter((b) => b.casaId !== id) }, 'Abitazione eliminata')
    setHouseId('')
    setEditingHouse(null)
  }

  const houseBills = houseId ? bills.filter((b) => b.casaId === houseId) : bills
  const query = search.trim().toLowerCase()
  const filtered = houseBills.filter(
    (b) =>
      (!category || b.categoria === category) &&
      (!query || `${b.titolo} ${b.fornitore || ''} ${b.note || ''}`.toLowerCase().includes(query)),
  )

  const unpaid = houseBills.filter((b) => !b.pagata)
  const year = today().slice(0, 4)
  const overdue = unpaid.filter((b) => billStatus(b).tipo === 'scaduta')
  const week = unpaid.filter((b) => {
    const d = daysUntil(b.scadenza)
    return d >= 0 && d <= 7
  })
  const thisMonth = unpaid.filter((b) => b.scadenza.startsWith(today().slice(0, 7)))
  const paidThisYear = houseBills.filter((b) => b.pagata && (b.dataPagamento || b.scadenza).startsWith(year))

  const selected = houses.find((h) => h.id === houseId)
  const houseOf = houses.length > 1 && !houseId ? (b: Bill) => houses.find((h) => h.id === b.casaId) : undefined
  const listProps = { bills: filtered, onToggle: togglePaid, onEdit: setEditingBill, houseOf }
  const isList = view === 'dapagare' || view === 'pagate' || view === 'tutte'

  return (
    <div className="app">
      <Sidebar
        user={user}
        houses={houses}
        bills={bills}
        houseId={houseId}
        view={view}
        urgent={overdue.length + week.length}
        onHouse={setHouseId}
        onView={setView}
        onNewBill={() => newBill()}
        onNewHouse={() => setEditingHouse({ colore: HOUSE_COLORS[houses.length % HOUSE_COLORS.length] })}
        onLogout={onLogout}
      />

      <main className="content">
        {view !== 'impostazioni' && (
          <>
            <div className="house-head">
              {selected ? (
                <>
                  <span className="house-ico big" style={{ background: selected.colore + '22' }}>{selected.icona}</span>
                  <div>
                    <h1>{selected.nome}</h1>
                    <div className="muted">
                      {selected.indirizzo || 'Nessun indirizzo'}
                      {selected.avvisi ? ' · avvisi attivi' : ' · avvisi disattivati'}
                    </div>
                  </div>
                  <span className="spacer" />
                  <button className="btn" onClick={() => setEditingHouse(selected)}>Modifica abitazione</button>
                </>
              ) : (
                <div>
                  <h1>Tutte le abitazioni</h1>
                  <div className="muted">
                    {houses.length} {houses.length === 1 ? 'abitazione' : 'abitazioni'} · scegli un'abitazione per vedere solo le sue bollette
                  </div>
                </div>
              )}
            </div>

            <section className="stats">
              <StatCard tone="danger" label="Scadute" count={overdue.length} total={sumBills(overdue)} onClick={() => setView('dapagare')} />
              <StatCard tone="warn" label="Entro 7 giorni" count={week.length} total={sumBills(week)} onClick={() => setView('dapagare')} />
              <StatCard tone="info" label="Da pagare questo mese" count={thisMonth.length} total={sumBills(thisMonth)} onClick={() => setView('calendario')} />
              <StatCard tone="ok" label={`Pagato nel ${year}`} count={paidThisYear.length} total={sumBills(paidThisYear)} onClick={() => setView('pagate')} />
            </section>
          </>
        )}

        {isList && (
          <div className="toolbar">
            <input ref={searchRef} className="search" placeholder="Cerca per nome, fornitore, note…  (Ctrl+F)" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
              <option value="">Tutte le categorie</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.icona} {c.nome}</option>
              ))}
            </select>
          </div>
        )}

        {view === 'dapagare' && <ToPayList {...listProps} onNew={() => newBill()} />}
        {view === 'pagate' && <PaidList {...listProps} />}
        {view === 'tutte' && <AllList {...listProps} />}
        {view === 'calendario' && <CalendarView bills={houseBills} onEdit={setEditingBill} onNew={(scadenza) => newBill({ scadenza })} />}
        {view === 'impostazioni' && (
          <SettingsView
            data={data}
            onChange={(next) => commit({ settings: { ...settings, ...next } }, 'Impostazioni salvate')}
            onImport={(imported) => {
              commit(imported, 'Backup importato')
              setHouseId('')
            }}
            onTest={async () => setMessage((await notifications.test()) ? 'Notifica di prova inviata' : 'Notifiche non supportate')}
            onCheck={async () => {
              await notifications.checkNow()
              setMessage('Controllo scadenze eseguito')
            }}
            notify={setMessage}
          />
        )}
      </main>

      {editingBill && (
        <BillModal
          bill={editingBill}
          houses={houses}
          onSave={saveBill}
          onCancel={() => setEditingBill(null)}
          onDelete={editingBill.id ? () => deleteBill(editingBill.id!) : undefined}
        />
      )}
      {editingHouse && (
        <HouseModal
          house={editingHouse}
          billCount={bills.filter((b) => b.casaId === editingHouse.id).length}
          canDelete={houses.length > 1}
          onSave={saveHouse}
          onCancel={() => setEditingHouse(null)}
          onDelete={editingHouse.id ? () => deleteHouse(editingHouse.id!) : undefined}
        />
      )}
      {message && <div className="toast" role="status">{message}</div>}
      {notifications.inApp && (
        <NoticeToast
          notice={notifications.inApp}
          onClose={notifications.dismiss}
          onOpen={() => {
            notifications.dismiss()
            setView('dapagare')
          }}
        />
      )}
    </div>
  )
}
