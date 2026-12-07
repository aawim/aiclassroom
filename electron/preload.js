const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  getDisplays: () => ipcRenderer.invoke('get-displays'),
  openProjectorWindow: (displayId) => ipcRenderer.invoke('open-projector-window', displayId),
  closeProjectorWindow: () => ipcRenderer.invoke('close-projector-window'),
  toggleFullscreen: () => ipcRenderer.invoke('toggle-fullscreen'),
  sendToProjector: (data) => ipcRenderer.send('sync-projector-data', data),
  onProjectorData: (callback) => {
    const handler = (event, data) => callback(data);
    ipcRenderer.on('projector-update', handler);
    return () => ipcRenderer.removeListener('projector-update', handler);
  },
  saveLectureOffline: (lecture) => ipcRenderer.invoke('sqlite-save-lecture', lecture),
  getOfflineLectures: () => ipcRenderer.invoke('sqlite-get-lectures'),
});
