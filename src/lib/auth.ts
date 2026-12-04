import { emptyData, sampleData } from './data'
import { newId } from './format'
import { storage } from './storage'
import { saveUserData } from './userData'

export interface User {
  id: string
  nome: string
}

const USERS = 'scadenzia:users'
const SESSION = 'scadenzia:session'

export const listUsers = async () => (await storage.get<User[]>(USERS)) ?? []

const normalizeName = (nome: string) => nome.trim().replace(/\s+/g, ' ')
const sameName = (a: string, b: string) => normalizeName(a).toLocaleLowerCase('it') === normalizeName(b).toLocaleLowerCase('it')

export const findByName = (users: User[], nome: string) => users.find((u) => sameName(u.nome, nome))

export async function restoreSession(): Promise<User | null> {
  const id = sessionStorage.getItem(SESSION) ?? (await storage.get<string>(SESSION))
  if (!id) return null
  return (await listUsers()).find((u) => u.id === id) ?? null
}

/**
 * Accesso con il solo nome: se il profilo non esiste viene creato.
 * "Resta collegato" salva la sessione in modo permanente; altrimenti dura fino alla chiusura.
 */
export async function login(input: { nome: string; remember: boolean; withSamples: boolean }): Promise<User> {
  const nome = normalizeName(input.nome)
  if (!nome) throw new Error('Inserisci il tuo nome')
  const users = await listUsers()
  let user = findByName(users, nome)
  if (!user) {
    user = { id: newId(), nome }
    await saveUserData(user.id, input.withSamples ? sampleData() : emptyData())
    await storage.set(USERS, [...users, user])
  }
  await storage.set(SESSION, input.remember ? user.id : null)
  sessionStorage.setItem(SESSION, user.id)
  return user
}

export async function logout() {
  sessionStorage.removeItem(SESSION)
  await storage.set(SESSION, null)
}
