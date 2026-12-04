const { app, BrowserWindow, Menu, Notification, Tray, ipcMain, nativeImage, shell, dialog } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const APP_NAME = 'Scadenziario Bollette'
const devUrl = process.env.VITE_DEV_SERVER_URL
const iconPath = path.join(__dirname, 'icon.png')

let window = null
let tray = null
let quitting = false
let keepInTray = false
let store = null

const storePath = () => path.join(app.getPath('userData'), 'scadenziario.json')

function loadStore() {
  if (store) return store
  try {
    store = JSON.parse(fs.readFileSync(storePath(), 'utf8'))
  } catch (error) {
    if (error instanceof SyntaxError) {
      // file illeggibile: lo mette da parte invece di sovrascriverlo
      const copy = `${storePath()}.danneggiato-${Date.now()}`
      fs.renameSync(storePath(), copy)
      dialog.showErrorBox(APP_NAME, `Il file dei dati è danneggiato. È stato conservato in:\n${copy}`)
    } else if (error.code !== 'ENOENT') {
      throw error
    }
    store = {}
  }
  return store
}

function saveStore() {
  const temp = `${storePath()}.tmp`
  fs.mkdirSync(path.dirname(temp), { recursive: true })
  fs.writeFileSync(temp, JSON.stringify(store, null, 2))
  fs.renameSync(temp, storePath())
}

function showWindow() {
  if (!window) return createWindow()
  if (window.isMinimized()) window.restore()
  window.show()
  window.focus()
}

function createWindow({ hidden = false } = {}) {
  window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1000,
    minHeight: 660,
    show: false,
    title: APP_NAME,
    icon: iconPath,
    backgroundColor: '#f4f6fb',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // il controllo delle scadenze deve girare anche a finestra nascosta
      backgroundThrottling: false,
    },
  })
  if (!hidden) window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (!devUrl || !url.startsWith(devUrl)) event.preventDefault()
  })
  window.on('close', (event) => {
    if (keepInTray && !quitting) {
      event.preventDefault()
      window.hide()
    }
  })
  window.on('closed', () => {
    window = null
  })
  if (devUrl) window.loadURL(devUrl)
  else window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}

function createTray() {
  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }))
  tray.setToolTip(APP_NAME)
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Apri', click: showWindow },
      { type: 'separator' },
      { label: 'Esci', click: () => app.quit() },
    ]),
  )
  tray.on('click', showWindow)
}

function registerIpc() {
  ipcMain.handle('storage:get', (_event, key) => loadStore()[key] ?? null)
  ipcMain.handle('storage:set', (_event, key, value) => {
    loadStore()[key] = value
    saveStore()
  })
  ipcMain.handle('data:open-folder', () => shell.openPath(app.getPath('userData')))
  ipcMain.handle('notify', (_event, notice) => {
    if (!Notification.isSupported()) return false
    const lines = [...notice.righe]
    if (notice.altre) lines.push(`…e altre ${notice.altre}`)
    const notification = new Notification({ title: notice.titolo, body: lines.join('\n'), icon: nativeImage.createFromPath(iconPath) })
    notification.on('click', () => {
      showWindow()
      window?.webContents.send('notification-click')
    })
    notification.show()
    return true
  })
  ipcMain.handle('system:apply', (_event, settings) => {
    keepInTray = Boolean(settings.riduciNellaBarra)
    // in sviluppo registrerebbe electron.exe, quindi solo nell'app installata
    if (app.isPackaged && settings.avvioAutomatico !== undefined) {
      app.setLoginItemSettings({ openAtLogin: Boolean(settings.avvioAutomatico), args: ['--hidden'] })
    }
  })
  ipcMain.handle('window:show', () => showWindow())
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.setAppUserModelId('it.scadenzia.app')
  app.on('second-instance', showWindow)
  app.on('before-quit', () => {
    quitting = true
  })
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null)
    registerIpc()
    createTray()
    createWindow({ hidden: process.argv.includes('--hidden') })
  })
}
