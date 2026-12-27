/**
 * Opt-in memory of the last other window title.
 * Titles are not written to disk. Watching starts off.
 */

function acceptTitle(title) {
  const clean = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 180);
  if (!clean) return null;
  if (/cortananorampancy|desktop overlay|^overlay$/i.test(clean)) return null;
  return clean;
}

function createWatchState() {
  return { enabled: false, title: null };
}

function answerAboutWindow(raw, state) {
  const t = String(raw || '').trim().toLowerCase();
  const current = state || createWatchState();
  if (t === 'watch this window' || t === 'watch my window' || t === 'start watching') {
    return {
      say: 'Watching is on. I will remember the title of the other window you were using. I do not read the screen contents, and I forget the title when I quit.',
      watch: true,
    };
  }
  if (t === 'stop watching' || t === 'stop reading the window') {
    return {
      say: 'Watching is off. I forgot the last window title.',
      watch: false,
    };
  }
  if (/\b(what am i working on|what window|which window|read this window|read the window)\b/.test(t)) {
    if (!current.enabled) {
      return { say: 'Watching is off. Say watch this window, or use the Watch button. It stays off until you opt in.' };
    }
    if (!current.title) {
      return { say: 'Watching is on, but I have not seen another window yet. Click another app, then ask again.' };
    }
    return { say: 'You were last in ' + current.title + '.' };
  }
  return null;
}

function modelPrompt(text, state) {
  const base = String(text || '').slice(0, 400);
  if (!state || !state.enabled || !state.title) return base.slice(0, 500);
  return (base + '\n\nThe user opted in. Last other window title: ' + state.title).slice(0, 500);
}

module.exports = { acceptTitle, createWatchState, answerAboutWindow, modelPrompt };
