const { app, BrowserWindow, ipcMain, globalShortcut, shell } = require('electron');
const path = require('path');
const { createMemoryStore, reply } = require('./commands');

const store = createMemoryStore();
let win = null;

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 380,
    height: 560,
    minWidth: 320,
    minHeight: 420,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  win.loadFile(path.join(__dirname, '..', 'overlay', 'panel.html'));
}

function showWindow() {
  if (!win) return;
  win.setIgnoreMouseEvents(false);
  win.show();
  win.focus();
}

app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('CommandOrControl+Shift+Space', showWindow);

  ipcMain.handle('assistant:ask', async (_event, text) => {
    const result = reply(text, store);
    if (result.openUrl && isHttpUrl(result.openUrl)) {
      await shell.openExternal(result.openUrl);
    }
    if (result.timer && result.timer.ms > 0 && result.timer.ms <= 30 * 60 * 1000) {
      setTimeout(() => {
        if (win && !win.isDestroyed()) {
          showWindow();
          win.webContents.send('assistant:timer', result.timer.message);
        }
      }, result.timer.ms);
    }
    return { say: result.say };
  });

  ipcMain.handle('window:clickThrough', (_event, enabled) => {
    if (!win) return false;
    win.setIgnoreMouseEvents(Boolean(enabled), { forward: true });
    return Boolean(enabled);
  });

  ipcMain.handle('window:hide', () => {
    if (win) win.hide();
  });

  ipcMain.handle('window:show', () => {
    showWindow();
  });

  ipcMain.handle('app:quit', () => {
    app.quit();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
