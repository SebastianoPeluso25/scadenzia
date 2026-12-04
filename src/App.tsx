import { useEffect, useState } from 'react'
import { AuthScreen } from './components/AuthScreen'
import { Dashboard } from './components/Dashboard'
import { logout, restoreSession, type User } from './lib/auth'

function App() {
  // undefined = sessione in fase di lettura
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    restoreSession().then(
      (restored) => {
        setUser(restored)
        // avviata nascosta all'accensione ma senza sessione: mostra il login
        if (!restored) window.desktop?.showWindow()
      },
      (e: Error) => {
        setError(e.message)
        window.desktop?.showWindow()
      },
    )
  }, [])

  if (error) return <div className="loading">Impossibile leggere i dati: {error}</div>
  if (user === undefined) return <div className="loading">Caricamento…</div>
  if (user === null) return <AuthScreen onAuth={setUser} />

  const handleLogout = async () => {
    await logout()
    await window.desktop?.applySystemSettings({ riduciNellaBarra: false })
    setUser(null)
  }

  return <Dashboard key={user.id} user={user} onLogout={handleLogout} />
}

export default App
