const { contextBridge, ipcRenderer } = require('electron');

// No file paths, channel names, Node APIs, or raw IPC objects reach the page.
contextBridge.exposeInMainWorld('scholar', Object.freeze({
  load: () => ipcRenderer.invoke('scholar:load'),
  save: (state, expectedProfileId, color) => ipcRenderer.invoke('scholar:save', state, expectedProfileId, color),
  createProfile: details => ipcRenderer.invoke('scholar:create-profile', details),
  switchProfile: id => ipcRenderer.invoke('scholar:switch-profile', id),
  reportCards: expectedProfileId => ipcRenderer.invoke('scholar:report-cards', expectedProfileId),
  exportProgress: () => ipcRenderer.invoke('scholar:export'),
  importProgress: () => ipcRenderer.invoke('scholar:import'),
  recover: () => ipcRenderer.invoke('scholar:recover'),
  dataPath: () => ipcRenderer.invoke('scholar:data-path'),
}));
