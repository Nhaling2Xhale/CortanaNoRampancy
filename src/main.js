const { app, BrowserWindow, ipcMain, globalShortcut, shell, session, clipboard, Notification, Tray, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { createFileStore, reply } = require('./commands');
const { completeWithModel, localChatEndpoint, safeModelName } = require('./model');
const { acceptTitle, createWatchState, answerAboutWindow, modelPrompt } = require('./window-context');
const { readActiveWindowTitle } = require('./active-window');

let win = null;
let tray = null;
let store = null;
let tasks = null;
const watch = createWatchState();

const FOLDER_NAMES = { downloads: 'downloads', documents: 'documents', desktop: 'desktop', home: 'home' };

function notify(body) {
  if (!Notification.isSupported()) return;
  new Notification({ title: 'Desk', body: String(body || '').slice(0, 180) }).show();
}
function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function boundsPath() {
  return path.join(app.getPath('userData'), 'window.json');
}

function loadBounds() {
  try {
    const bounds = JSON.parse(fs.readFileSync(boundsPath(), 'utf8'));
    if (bounds && Number.isFinite(bounds.width) && Number.isFinite(bounds.height)) return bounds;
  } catch {
    /* first launch */
  }
  return { width: 400, height: 640 };
}

function saveBounds() {
  if (!win || win.isDestroyed()) return;
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(boundsPath(), JSON.stringify(win.getBounds()));
}

function allowMicrophone(_webContents, permission, callback) {
  callback(permission === 'media' || permission === 'audioCapture' || permission === 'microphone');
}

function currentBoard() {
  return {
    notes: store.all().map((item) => item.text),
    tasks: tasks.all().map((item) => item.text),
  };
}

function watchStatus() {
  return { enabled: watch.enabled, title: watch.title };
}

function setWatch(enabled) {
  watch.enabled = Boolean(enabled);
  if (!watch.enabled) watch.title = null;
  return watchStatus();
}

async function captureOtherWindow() {
  if (!watch.enabled) return;
  const title = acceptTitle(await readActiveWindowTitle());
  if (title) watch.title = title;
}

function createWindow() {
  win = new BrowserWindow({
    ...loadBounds(),
    minWidth: 340,
    minHeight: 480,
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
  win.on('moved', saveBounds);
  win.on('resized', saveBounds);
  win.on('blur', () => {
    captureOtherWindow();
  });
}

function createTray() {
  // Simple tray using a data URL or native icon; Electron will fall back gracefully
  tray = new Tray(path.join(__dirname, '..', 'overlay', 'icon.png').replace(/icon.png$/, 'panel.html')); // placeholder - use native if missing
  try {
    // Prefer a real icon if present; otherwise Tray accepts an empty path on some platforms
  } catch {}
  const menu = Menu.buildFromTemplate([
    { label: 'Show Desk', click: () => showWindow() },
    { label: 'Hide', click: () => { if (win) win.hide(); } },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setToolTip('Desk companion');
  tray.setContextMenu(menu);
  tray.on('click', () => showWindow());
}

function showWindow() {
  if (!win) return;
  win.setIgnoreMouseEvents(false);
  win.show();
  win.focus();
}

function openApp(name) {
  return new Promise((resolve) => {
    const cmd = process.platform === 'win32' ? `start "" ${name}` : name;
    exec(cmd, { windowsHide: true }, (err) => {
      resolve(!err);
    });
  });
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler(allowMicrophone);
  store = createFileStore(fs, path.join(app.getPath('userData'), 'notes.json'));
  tasks = createFileStore(fs, path.join(app.getPath('userData'), 'tasks.json'));
  createWindow();
  createTray();
  globalShortcut.register('CommandOrControl+Shift+Space', showWindow);

  ipcMain.handle('assistant:ask', async (_event, text) => {
    const aboutWindow = answerAboutWindow(text, watch);
    if (aboutWindow) {
      if (typeof aboutWindow.watch === 'boolean') setWatch(aboutWindow.watch);
      return { say: aboutWindow.say, source: 'local', watching: watch.enabled, board: currentBoard() };
    }

    const result = reply(text, store, tasks);
    if (result.copy) {
      clipboard.writeText(result.copy);
    }
    if (result.paste) {
      const clip = clipboard.readText().replace(/\s+/g, ' ').trim().slice(0, 500);
      result.say = clip ? 'Clipboard: ' + clip : 'The clipboard is empty.';
    }
    if (result.openPath && FOLDER_NAMES[result.openPath]) {
      const target = app.getPath(FOLDER_NAMES[result.openPath]);
      const error = await shell.openPath(target);
      if (error) result.say = 'I could not open that folder.';
    }
    if (result.openApp) {
      const ok = await openApp(result.openApp);
      if (!ok) result.say = 'I could not open that app.';
    }
    if (result.openUrl && isHttpUrl(result.openUrl)) {
      await shell.openExternal(result.openUrl);
    }
    if (result.timer && result.timer.ms > 0 && result.timer.ms <= 30 * 60 * 1000) {
      setTimeout(() => {
        if (win && !win.isDestroyed()) {
          showWindow();
          win.webContents.send('assistant:timer', result.timer.message);
          notify(result.timer.message);
        }
      }, result.timer.ms);
    }

    let say = result.say;
    let source = 'local';
    if (say.includes('do not know')) {
      const endpoint = localChatEndpoint(process.env.OLLAMA_HOST);
      if (endpoint) {
        const modelReply = await completeWithModel(modelPrompt(text, watch), {
          fetch: global.fetch,
          endpoint,
          model: safeModelName(process.env.OLLAMA_MODEL),
          timeoutMs: 8000,
        });
        if (modelReply) {
          say = modelReply;
          source = 'ollama';
        }
      }
    }
    return { say, source, watching: watch.enabled, board: currentBoard(), timerMs: result.timer ? result.timer.ms : 0 };
  });

  ipcMain.handle('assistant:board', () => currentBoard());

  ipcMain.handle('window:watch', (_event, enabled) => {
    const state = setWatch(enabled);
    if (state.enabled) captureOtherWindow();
    return state;
  });

  ipcMain.handle('window:clickThrough', (_event, enabled) => {
    if (!win) return false;
    win.setIgnoreMouseEvents(Boolean(enabled), { forward: true });
    return Boolean(enabled);
  });

  ipcMain.handle('window:hide', () => {
    saveBounds();
    if (win) win.hide();
  });

  ipcMain.handle('window:show', () => {
    showWindow();
  });

  ipcMain.handle('app:quit', () => {
    saveBounds();
    app.quit();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (tray) tray.destroy();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
