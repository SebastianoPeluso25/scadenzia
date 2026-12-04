const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  storageGet: (key) => ipcRenderer.invoke('storage:get', key),
  storageSet: (key, value) => ipcRenderer.invoke('storage:set', key, value),
  openDataFolder: () => ipcRenderer.invoke('data:open-folder'),
  notify: (notice) => ipcRenderer.invoke('notify', notice),
  applySystemSettings: (settings) => ipcRenderer.invoke('system:apply', settings),
  showWindow: () => ipcRenderer.invoke('window:show'),
  onNotificationClick: (callback) => {
    const listener = () => callback()
    ipcRenderer.on('notification-click', listener)
    return () => ipcRenderer.removeListener('notification-click', listener)
  },
})
