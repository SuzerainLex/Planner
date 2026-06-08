const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('planner', {
  getData: () => ipcRenderer.invoke('get-data'),
  saveNotes: (notes) => ipcRenderer.invoke('save-notes', notes),
  saveTasks: (tasks) => ipcRenderer.invoke('save-tasks', tasks),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  getAutoStart: () => ipcRenderer.invoke('get-auto-start'),
});
