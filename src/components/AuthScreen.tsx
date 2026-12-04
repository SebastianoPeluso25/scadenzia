import { useEffect, useState, type FormEvent } from 'react'
import { findByName, listUsers, login, type User } from '../lib/auth'

export function AuthScreen({ onAuth }: { onAuth: (user: User) => void }) {
  const [users, setUsers] = useState<User[]>([])
  const [nome, setNome] = useState('')
  const [remember, setRemember] = useState(true)
  const [withSamples, setWithSamples] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isNew = nome.trim() !== '' && !findByName(users, nome)

  useEffect(() => {
    listUsers().then(setUsers, (e: Error) => setError(e.message))
  }, [])

  const enter = async (name: string) => {
    setBusy(true)
    setError('')
    try {
      onAuth(await login({ nome: name, remember, withSamples }))
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    enter(nome)
  }

  return (
    <div className="auth">
      <aside className="auth-hero">
        <div className="auth-brand">
          <img className="brand-logo" src="./favicon.png" alt="" /> Scadenziario Bollette
        </div>
        <div>
          <h1>Mai più una bolletta dimenticata.</h1>
          <ul>
            <li><span>🏘️</span> Tutte le tue abitazioni in un unico posto</li>
            <li><span>🔔</span> Avvisi prima di ogni scadenza</li>
            <li><span>📅</span> Calendario e storico dei pagamenti</li>
          </ul>
        </div>
        <p>I tuoi dati restano su questo computer.</p>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <div>
            <h2>Benvenuto</h2>
            <p className="help">Scrivi il tuo nome per entrare.</p>
          </div>
          <label>
            Nome
            <input autoFocus required maxLength={40} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label className="inline">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Resta collegato
          </label>
          {isNew && (
            <label className="inline">
              <input type="checkbox" checked={withSamples} onChange={(e) => setWithSamples(e.target.checked)} />
              Inizia con alcune bollette di esempio
            </label>
          )}
          {error && <div className="error" role="alert">{error}</div>}
          <button type="submit" className="btn primary block" disabled={busy}>
            {busy ? 'Attendi…' : 'Entra'}
          </button>
          {users.length > 0 && (
            <div className="pick">
              <span className="pick-label">Oppure scegli un profilo</span>
              {users.map((u) => (
                <button key={u.id} type="button" className="house-chip" disabled={busy} onClick={() => enter(u.nome)}>
                  👤 {u.nome}
                </button>
              ))}
            </div>
          )}
        </form>
      </main>
    </div>
  )
}
