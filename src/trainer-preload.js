'use strict';

const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('trainerApi', {
  getSettings: () => ipcRenderer.invoke('trainer:get-settings'),
  saveSettings: (partial) => ipcRenderer.invoke('trainer:save-settings', partial),
  listGames: () => ipcRenderer.invoke('trainer:list-games'),
  importGames: () => ipcRenderer.invoke('trainer:import-games'),
  onImportProgress: (callback) => subscribe('trainer:import-progress', callback),
  getAnalysis: (id) => ipcRenderer.invoke('trainer:get-analysis', id),
  saveAnalysis: (id, summary, detail) => ipcRenderer.invoke('trainer:save-analysis', id, summary, detail),
  addBotGame: (game) => ipcRenderer.invoke('trainer:add-bot-game', game),
  getPuzzles: () => ipcRenderer.invoke('trainer:get-puzzles'),
  mergePuzzles: (fresh) => ipcRenderer.invoke('trainer:merge-puzzles', fresh),
  updatePuzzle: (puzzle) => ipcRenderer.invoke('trainer:update-puzzle', puzzle),
  getLiveState: () => ipcRenderer.invoke('trainer:get-live-state'),
  onLiveState: (callback) => subscribe('trainer:live-state', callback),
  onGamesUpdated: (callback) => subscribe('trainer:games-updated', callback),
  openGameUrl: (url) => ipcRenderer.invoke('trainer:open-game-url', url),
  resetData: () => ipcRenderer.invoke('trainer:reset-data')
});
