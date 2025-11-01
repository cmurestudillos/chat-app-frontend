const { contextBridge, ipcRenderer } = require('electron');

// Exponer APIs seguras al renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Notificaciones
  showNotification: (title, body) => {
    ipcRenderer.send('show-notification', { title, body });
  },

  // Listeners
  onUpdateAvailable: callback => {
    ipcRenderer.on('update-available', callback);
  },

  onUpdateDownloaded: callback => {
    ipcRenderer.on('update-downloaded', callback);
  },

  onOpenSettings: callback => {
    ipcRenderer.on('open-settings', callback);
  },

  onOpenAbout: callback => {
    ipcRenderer.on('open-about', callback);
  },

  // Info de la app
  getAppVersion: () => {
    return require('./package.json').version;
  },
});
