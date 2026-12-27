const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('assistant', {
  ask: (text) => ipcRenderer.invoke('assistant:ask', String(text || '').slice(0, 500)),
  board: () => ipcRenderer.invoke('assistant:board'),
  setClickThrough: (enabled) => ipcRenderer.invoke('window:clickThrough', Boolean(enabled)),
  setWatch: (enabled) => ipcRenderer.invoke('window:watch', Boolean(enabled)),
  hide: () => ipcRenderer.invoke('window:hide'),
  show: () => ipcRenderer.invoke('window:show'),
  quit: () => ipcRenderer.invoke('app:quit'),
  onTimer: (handler) => {
    ipcRenderer.on('assistant:timer', (_event, message) => handler(String(message || '')));
  },
});
