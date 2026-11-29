// Exposes a tiny, safe API to the launcher and the game – no Node access for the pages.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('bakusa', {
  quit: () => ipcRenderer.send('bakusa:quit'),
  toggleFullscreen: () => ipcRenderer.send('bakusa:fullscreen'),
  onUpdate: (cb) => ipcRenderer.on('bakusa:update', (_e, d) => cb(d)),
  installUpdate: () => ipcRenderer.send('bakusa:install-update'),
  checkUpdate: () => ipcRenderer.send('bakusa:check-update'),
  // launcher (v2.6)
  launch: (opts) => ipcRenderer.send('bakusa:launch', opts),
  minimize: () => ipcRenderer.send('bakusa:minimize'),
  close: () => ipcRenderer.send('bakusa:close'),
  getInfo: () => ipcRenderer.invoke('bakusa:info'),
  openReleases: () => ipcRenderer.send('bakusa:releases'),
  // live updates (v2.7)
  onLive: (cb) => ipcRenderer.on('bakusa:live', (_e, d) => cb(d)),
  liveCheck: () => ipcRenderer.invoke('bakusa:live-check'),
  reloadLauncher: () => ipcRenderer.send('bakusa:reload-launcher'),
  reloadGame: (slot) => ipcRenderer.send('bakusa:reload-game', slot),
  // Unreal 3D match client (v2.8)
  unrealAvailable: () => ipcRenderer.invoke('bakusa:unreal-available'),
  unrealPlay: (setupJson, opts) => ipcRenderer.invoke('bakusa:unreal-play', setupJson, opts),
  // v2.9 setup assistant
  unrealStatus: () => ipcRenderer.invoke('bakusa:unreal-status'),
  unrealBuild: () => ipcRenderer.invoke('bakusa:unreal-build'),
  platform: 'windows',
});
