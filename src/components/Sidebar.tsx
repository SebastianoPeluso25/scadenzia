import type { CSSProperties } from 'react'
import type { User } from '../lib/auth'
import { daysUntil } from '../lib/format'
import type { Bill, House } from '../lib/types'
import { VIEWS, type ViewId } from './views'

interface Props {
  user: User
  houses: House[]
  bills: Bill[]
  houseId: string
  view: ViewId
  urgent: number
  onHouse: (id: string) => void
  onView: (view: ViewId) => void
  onNewBill: () => void
  onNewHouse: () => void
  onLogout: () => void
}

export function Sidebar({ user, houses, bills, houseId, view, urgent, onHouse, onView, onNewBill, onNewHouse, onLogout }: Props) {
  const urgentFor = (id: string) =>
    bills.filter((b) => !b.pagata && (!id || b.casaId === id) && daysUntil(b.scadenza) <= 7).length

  const houseButton = (id: string, name: string, icon: string, color?: string, muted?: boolean) => {
    const count = urgentFor(id)
    return (
      <button
        key={id}
        className={`house-item ${houseId === id ? 'active' : ''}`}
        style={{ '--hc': color } as CSSProperties}
        onClick={() => onHouse(id)}
      >
        <span className="house-ico" style={{ background: (color ?? '#7d8597') + '22' }}>{icon}</span>
        <span className="house-name">
          {name}
          {muted && <span title="Avvisi disattivati"> 🔕</span>}
        </span>
        {count > 0 && <span className="badge">{count}</span>}
      </button>
    )
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <img className="brand-logo" src="./favicon.png" alt="" />
        <div>
          <div className="brand-name">Scadenziario</div>
          <div className="brand-sub">Bollette di casa</div>
        </div>
      </div>
      <button className="btn primary block" onClick={onNewBill} title="Ctrl+N">+ Nuova scadenza</button>
      <div className="houses">
        <div className="side-title">Abitazioni</div>
        {houseButton('', 'Tutte', '🏘️')}
        {houses.map((h) => houseButton(h.id, h.nome, h.icona, h.colore, !h.avvisi))}
        <button className="house-add" onClick={onNewHouse}>+ Nuova abitazione</button>
      </div>
      <div className="side-title">Viste</div>
      <nav>
        {VIEWS.map((v, i) => (
          <button key={v.id} className={`nav-item ${view === v.id ? 'active' : ''}`} onClick={() => onView(v.id)} title={`Ctrl+${i + 1}`}>
            <span>{v.icona}</span> {v.nome}
            {v.id === 'dapagare' && urgent > 0 && <span className="badge">{urgent}</span>}
          </button>
        ))}
      </nav>
      <div className="user-box">
        <span className="avatar">{user.nome.charAt(0).toUpperCase()}</span>
        <div className="user-info">
          <div className="user-name" title={user.nome}>{user.nome}</div>
        </div>
        <button className="btn" onClick={onLogout}>Esci</button>
      </div>
    </aside>
  )
}
