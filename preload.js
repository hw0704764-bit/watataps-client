const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('api', {
  connect: c => ipcRenderer.invoke('connect', c),
  disconnect: () => ipcRenderer.invoke('disconnect'),
  run: o => ipcRenderer.invoke('run', o),
  stop: () => ipcRenderer.invoke('stop'),
  onLog: fn => ipcRenderer.on('log', (_, t) => fn(t))
})
