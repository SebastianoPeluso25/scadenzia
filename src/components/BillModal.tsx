import { useState, type CSSProperties, type FormEvent } from 'react'
import { useEscape } from '../hooks/useEscape'
import { CATEGORIES, categoryById, RECURRENCES } from '../lib/constants'
import { today } from '../lib/format'
import type { Bill, House, RecurrenceId } from '../lib/types'
import { Modal } from './Modal'

interface Props {
  bill: Partial<Bill>
  houses: House[]
  onSave: (bill: Bill) => void
  onCancel: () => void
  onDelete?: () => void
}

export function BillModal({ bill, houses, onSave, onCancel, onDelete }: Props) {
  const [form, setForm] = useState(() => ({
    id: '',
    titolo: '',
    categoria: 'condominio',
    fornitore: '',
    scadenza: today(),
    ricorrenza: 'nessuna' as RecurrenceId,
    fineRicorrenza: '',
    pagata: false,
    dataPagamento: '',
    note: '',
    casaId: houses[0].id,
    ...bill,
    importo: String(bill.importo ?? ''),
  }))
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isNew = !bill.id
  useEscape(onCancel)

  const set = (changes: Partial<typeof form>) => setForm((f) => ({ ...f, ...changes }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.scadenza) return setError('Inserisci la data di scadenza')
    const raw = form.importo.trim().replace(',', '.')
    const importo = raw === '' ? '' : Number(raw)
    if (importo !== '' && (!Number.isFinite(importo) || importo < 0)) return setError('Importo non valido')
    onSave({ ...form, titolo: form.titolo.trim() || categoryById(form.categoria).nome, importo })
  }

  return (
    <Modal title={isNew ? 'Nuova scadenza' : 'Modifica scadenza'} onClose={onCancel} onSubmit={submit}>
      <div className="house-pick">
        <span className="pick-label">Abitazione</span>
        {houses.map((h) => (
          <button
            key={h.id}
            type="button"
            className={`house-chip ${form.casaId === h.id ? 'sel' : ''}`}
            style={{ '--hc': h.colore } as CSSProperties}
            onClick={() => set({ casaId: h.id })}
          >
            {h.icona} {h.nome}
          </button>
        ))}
      </div>
      <div className="cat-grid">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`cat ${form.categoria === c.id ? 'sel' : ''}`}
            style={{ '--c': c.colore } as CSSProperties}
            onClick={() => set({ categoria: c.id })}
          >
            <span>{c.icona}</span>
            {c.nome}
          </button>
        ))}
      </div>
      <div className="grid2">
        <label>
          Descrizione
          <input autoFocus value={form.titolo} onChange={(e) => set({ titolo: e.target.value })} placeholder="es. Rata condominio 3° trimestre" />
        </label>
        <label>
          Fornitore / Amministratore
          <input value={form.fornitore} onChange={(e) => set({ fornitore: e.target.value })} placeholder="es. Enel, Studio Rossi…" />
        </label>
        <label>
          Importo (€)
          <input inputMode="decimal" value={form.importo} onChange={(e) => set({ importo: e.target.value })} placeholder="0,00" />
        </label>
        <label>
          Data di scadenza
          <input type="date" required value={form.scadenza} onChange={(e) => set({ scadenza: e.target.value })} />
        </label>
        <label>
          Si ripete
          <select value={form.ricorrenza} onChange={(e) => set({ ricorrenza: e.target.value as RecurrenceId })}>
            {RECURRENCES.map((r) => (
              <option key={r.id} value={r.id}>{r.nome}</option>
            ))}
          </select>
        </label>
        {form.ricorrenza !== 'nessuna' && (
          <label>
            Fino al (facoltativo)
            <input type="date" value={form.fineRicorrenza} onChange={(e) => set({ fineRicorrenza: e.target.value })} />
          </label>
        )}
      </div>
      {form.ricorrenza !== 'nessuna' && (
        <p className="help">Quando segni questa bolletta come pagata, verrà creata automaticamente la scadenza successiva.</p>
      )}
      <div className="paid-box">
        <label className="switch">
          <input type="checkbox" checked={form.pagata} onChange={(e) => set({ pagata: e.target.checked, dataPagamento: e.target.checked ? form.dataPagamento || today() : '' })} />
          <span className="slider" />
          Già pagata
        </label>
        {form.pagata && (
          <label className="inline">
            Pagata il
            <input type="date" value={form.dataPagamento} onChange={(e) => set({ dataPagamento: e.target.value })} />
          </label>
        )}
      </div>
      <label>
        Note
        <textarea rows={3} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Codice cliente, IBAN, modalità di pagamento…" />
      </label>
      {error && <div className="error" role="alert">{error}</div>}
      <footer>
        {onDelete &&
          (confirmDelete ? (
            <>
              <span className="error">Eliminare davvero?</span>
              <button type="button" className="btn danger" onClick={onDelete}>Sì, elimina</button>
              <button type="button" className="btn ghost" onClick={() => setConfirmDelete(false)}>No</button>
            </>
          ) : (
            <button type="button" className="btn danger-ghost" onClick={() => setConfirmDelete(true)}>Elimina</button>
          ))}
        <span className="spacer" />
        <button type="button" className="btn" onClick={onCancel}>Annulla</button>
        <button type="submit" className="btn primary">{isNew ? 'Aggiungi' : 'Salva'}</button>
      </footer>
    </Modal>
  )
}
