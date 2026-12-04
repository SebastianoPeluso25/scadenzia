import { useState, type FormEvent } from 'react'
import { useEscape } from '../hooks/useEscape'
import { HOUSE_COLORS, HOUSE_ICONS } from '../lib/constants'
import type { House } from '../lib/types'
import { Modal } from './Modal'

interface Props {
  house: Partial<House>
  billCount: number
  canDelete: boolean
  onSave: (house: House) => void
  onCancel: () => void
  onDelete?: () => void
}

export function HouseModal({ house, billCount, canDelete, onSave, onCancel, onDelete }: Props) {
  const [form, setForm] = useState<House>(() => ({
    id: '', nome: '', indirizzo: '', note: '', icona: '🏠', colore: HOUSE_COLORS[1], avvisi: true, ...house,
  }))
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isNew = !house.id
  useEscape(onCancel)

  const set = (changes: Partial<House>) => setForm((f) => ({ ...f, ...changes }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.nome.trim()) return setError("Dai un nome all'abitazione")
    onSave({ ...form, nome: form.nome.trim() })
  }

  return (
    <Modal title={isNew ? 'Nuova abitazione' : 'Modifica abitazione'} onClose={onCancel} onSubmit={submit}>
      <div className="grid2">
        <label>
          Nome
          <input autoFocus value={form.nome} onChange={(e) => set({ nome: e.target.value })} placeholder="es. Casa via Roma, Casa al mare" />
        </label>
        <label>
          Indirizzo
          <input value={form.indirizzo} onChange={(e) => set({ indirizzo: e.target.value })} placeholder="es. Via Roma 12, Milano" />
        </label>
      </div>
      <div className="pick">
        <span className="pick-label">Icona</span>
        {HOUSE_ICONS.map((icon) => (
          <button key={icon} type="button" className={`pick-ico ${form.icona === icon ? 'sel' : ''}`} onClick={() => set({ icona: icon })}>{icon}</button>
        ))}
      </div>
      <div className="pick">
        <span className="pick-label">Colore</span>
        {HOUSE_COLORS.map((color) => (
          <button key={color} type="button" aria-label={color} className={`pick-col ${form.colore === color ? 'sel' : ''}`} style={{ background: color }} onClick={() => set({ colore: color })} />
        ))}
      </div>
      <div className="paid-box">
        <label className="switch">
          <input type="checkbox" checked={form.avvisi} onChange={(e) => set({ avvisi: e.target.checked })} />
          <span className="slider" />
          Ricevi avvisi per le bollette di questa abitazione
        </label>
      </div>
      <label>
        Note
        <textarea rows={2} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Amministratore, codici POD/PDR, contatti utili…" />
      </label>
      {error && <div className="error" role="alert">{error}</div>}
      <footer>
        {onDelete && canDelete &&
          (confirmDelete ? (
            <>
              <span className="error">Elimina anche {billCount} {billCount === 1 ? 'bolletta' : 'bollette'}?</span>
              <button type="button" className="btn danger" onClick={onDelete}>Sì, elimina</button>
              <button type="button" className="btn ghost" onClick={() => setConfirmDelete(false)}>No</button>
            </>
          ) : (
            <button type="button" className="btn danger-ghost" onClick={() => setConfirmDelete(true)}>Elimina abitazione</button>
          ))}
        <span className="spacer" />
        <button type="button" className="btn" onClick={onCancel}>Annulla</button>
        <button type="submit" className="btn primary">{isNew ? 'Crea abitazione' : 'Salva'}</button>
      </footer>
    </Modal>
  )
}
