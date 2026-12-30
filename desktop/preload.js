/**
 * Raf E-Kitap — Güvenli Electron Preload Köprüsü
 * Renderer arayüzüne yalnızca sınırlı masaüstü dosya açma ve menü olaylarını açar.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rafDesktop', {
  isDesktop: true,
  platform: process.platform,
  openBookDialog: () => ipcRenderer.invoke('raf:open-book-dialog'),
  onImportFiles: (callback) => {
    const handler = (_event, files) => callback(files);
    ipcRenderer.on('raf:import-files', handler);
    return () => ipcRenderer.removeListener('raf:import-files', handler);
  },
  onMenuCommand: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('raf:menu-command', handler);
    return () => ipcRenderer.removeListener('raf:menu-command', handler);
  }
});
