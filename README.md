# Scadenziario Bollette

App desktop (React + TypeScript + Electron) per gestire le scadenze delle bollette di casa.

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm run desktop:dev` | App desktop in sviluppo, con ricarica automatica |
| `npm run desktop` | Compila e apre l'app desktop |
| `npm run dist` | Crea l'installer Windows in `release/` |
| `npm run dev` | Solo interfaccia, nel browser |
| `npm run build` / `npm run lint` | Compilazione e controlli |

## Funzioni

- Accesso con il solo nome, con dati separati per ogni profilo
- Più abitazioni, scadenze ricorrenti, calendario, storico dei pagamenti
- Notifiche di sistema, icona nella barra di sistema, avvio automatico (app installata)
- Backup esportabile e importabile in JSON
- Scorciatoie: `Ctrl+N` nuova scadenza, `Ctrl+F` cerca, `Ctrl+1…5` cambia vista

## Dati e sicurezza

Per il momento **non c'è password**: chiunque usi il computer può aprire qualsiasi profilo.
Non esiste un server e i dati non sono cifrati. Nell'app desktop sono nel file
`scadenziario.json` nella cartella dati (Impostazioni → Apri cartella dati).
