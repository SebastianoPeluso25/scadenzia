import { useRef } from 'react'
import { exportBackup, readBackup } from '../lib/backup'
import type { Settings, UserData } from '../lib/types'

interface Props {
  data: UserData
  onChange: (changes: Partial<Settings>) => void
  onImport: (data: UserData) => void
  onTest: () => void
  onCheck: () => void
  notify: (message: string) => void
}

export function SettingsView({ data, onChange, onImport, onTest, onCheck, notify }: Props) {
  const { settings } = data
  const fileRef = useRef<HTMLInputElement>(null)
  const isDesktop = Boolean(window.desktop)

  const importFile = async (file: File) => {
    try {
      const imported = await readBackup(file)
      if (window.confirm('Importare il backup? Le scadenze attuali verranno sostituite.')) onImport(imported)
    } catch (e) {
      notify(`Errore: ${(e as Error).message}`)
    }
  }

  const toggle = (key: 'notificheAttive' | 'avvioAutomatico' | 'riduciNellaBarra', label: string) => (
    <label className="switch">
      <input type="checkbox" checked={settings[key]} onChange={(e) => onChange({ [key]: e.target.checked })} />
      <span className="slider" /> {label}
    </label>
  )

  return (
    <section className="settings">
      <h2>Impostazioni</h2>
      <div className="card">
        <h3>🔔 Avvisi</h3>
        {toggle('notificheAttive', 'Notifiche attive')}
        <div className="grid2">
          <label>
            Avvisami con quanti giorni di anticipo
            <select value={settings.giorniPreavviso} onChange={(e) => onChange({ giorniPreavviso: Number(e.target.value) })}>
              {[0, 1, 2, 3, 5, 7, 10, 15].map((n) => (
                <option key={n} value={n}>{n === 0 ? 'Solo il giorno della scadenza' : `${n} ${n === 1 ? 'giorno' : 'giorni'} prima`}</option>
              ))}
            </select>
          </label>
          <label>
            Non prima delle ore
            <select value={settings.oraNotifica} onChange={(e) => onChange({ oraNotifica: Number(e.target.value) })}>
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
              ))}
            </select>
          </label>
        </div>
        <p className="help">Riceverai al massimo un avviso al giorno per ogni bolletta non pagata, finché non la segni come pagata. Le bollette scadute continuano a essere segnalate.</p>
        <div className="actions">
          <button className="btn" onClick={onTest}>Invia notifica di prova</button>
          <button className="btn" onClick={onCheck}>Controlla scadenze adesso</button>
        </div>
      </div>

      {isDesktop && (
        <div className="card">
          <h3>💻 Avvio</h3>
          {toggle('avvioAutomatico', "Avvia automaticamente all'accensione del computer")}
          {toggle('riduciNellaBarra', 'Chiudendo la finestra, resta attivo nella barra di sistema (consigliato per ricevere gli avvisi)')}
          <p className="help">L'avvio automatico funziona con l'app installata. Per ricevere gli avvisi dopo l'accensione serve anche "Resta collegato" al login.</p>
        </div>
      )}

      <div className="card">
        <h3>💾 Dati e backup</h3>
        <p className="help">I dati sono salvati solo su questo computer. Esporta un backup di tanto in tanto, per esempio su una chiavetta o nel cloud.</p>
        <div className="actions">
          <button className="btn" onClick={() => exportBackup(data)}>Esporta backup</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Importa backup</button>
          {isDesktop && <button className="btn ghost" onClick={() => window.desktop?.openDataFolder()}>Apri cartella dati</button>}
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) importFile(file)
            }}
          />
        </div>
      </div>
    </section>
  )
}
