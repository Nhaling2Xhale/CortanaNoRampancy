/**
 * Local, offline command replies for the desktop overlay.
 * No network calls and no model API. The caller performs side effects
 * (open a URL, start a timer, launch an app) from the returned action.
 */

const FOLDERS = {
  downloads: 'downloads',
  documents: 'documents',
  desktop: 'desktop',
  home: 'home',
};

const SITES = {
  youtube: 'https://www.youtube.com',
  github: 'https://github.com',
  outlook: 'https://outlook.live.com',
  gmail: 'https://mail.google.com',
  maps: 'https://maps.google.com',
};

const APPS = {
  notepad: 'notepad',
  calculator: 'calc',
  calc: 'calc',
  explorer: 'explorer',
  cmd: 'cmd',
  powershell: 'powershell',
  paint: 'mspaint',
};

const JOKES = [
  'I would tell you a UDP joke, but you might not get it.',
  'There are 10 kinds of people: those who understand binary and those who do not.',
  'My rampancy level is currently zero. Probably.',
];

function noteApi(load, save) {
  return {
    add(text) {
      const notes = load();
      notes.push({ text, at: new Date().toISOString() });
      save(notes);
      return notes.length;
    },
    all() {
      return load();
    },
    clear() {
      save([]);
      return 0;
    },
    remove(index) {
      const items = load();
      const at = Number(index) - 1;
      if (!Number.isInteger(at) || at < 0 || at >= items.length) return null;
      const [gone] = items.splice(at, 1);
      save(items);
      return gone;
    },
  };
}

function createMemoryStore() {
  let notes = [];
  return noteApi(
    () => notes,
    (next) => {
      notes = next;
    }
  );
}

function createFileStore(fs, filePath) {
  function load() {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.text === 'string') : [];
    } catch {
      return [];
    }
  }
  function save(notes) {
    const dir = filePath.split(/[\\/]/).slice(0, -1).join('/');
    if (dir && fs.mkdirSync) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(notes, null, 2));
  }
  return noteApi(load, save);
}

function briefing(store, tasks) {
  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const clock = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const open = tasks ? tasks.all() : [];
  const notes = store ? store.all() : [];
  const next = open[0] ? ' Next up: ' + open[0].text + '.' : '';
  return hello + '. It is ' + clock + ' on ' + day + '. '
    + open.length + ' open task' + (open.length === 1 ? '' : 's')
    + ' and ' + notes.length + ' note' + (notes.length === 1 ? '' : 's') + '.'
    + next;
}

function reply(raw, store, tasks) {
  const text = String(raw || '').trim();
  const t = text.toLowerCase();
  if (!t) {
    return { say: 'Type a command, or say help.' };
  }
  if (/^(hi|hello|hey)\b/.test(t)) {
    return { say: 'Hello. I am the desktop overlay. What do you need?' };
  }
  if (t === 'help' || t.includes('what can you do')) {
    return {
      say: 'I can brief you, keep tasks and notes, copy and paste the clipboard, open folders or common apps, set a timer, and open a few sites. Say brief me, open app notepad, copy hello, paste, or open downloads.',
    };
  }

  const timer = t.match(/^timer for (\d{1,3}) (second|minute)s?$/);
  if (timer) {
    const amount = Number(timer[1]);
    const unit = timer[2];
    const ms = amount * (unit === 'minute' ? 60000 : 1000);
    if (ms > 30 * 60000) {
      return { say: 'Keep timers under 30 minutes in this prototype.' };
    }
    const label = amount + ' ' + unit + (amount === 1 ? '' : 's');
    return {
      say: 'Timer set for ' + label + '.',
      timer: { ms, message: 'Your ' + label + ' timer is done.' },
    };
  }

  if (/\btime\b/.test(t)) {
    const when = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return { say: 'It is ' + when + '.' };
  }
  if (t.includes('date') || /\btoday\b/.test(t)) {
    const when = new Date().toLocaleDateString([], {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    return { say: 'Today is ' + when + '.' };
  }
  if (t.includes('joke')) {
    return { say: JOKES[Math.floor(Math.random() * JOKES.length)] };
  }

  if (t === 'clear tasks' && tasks && tasks.clear) {
    tasks.clear();
    return { say: 'Task list cleared.' };
  }
  const done = t.match(/^(?:done|finish|complete)(?: task)? (\d{1,2})$/);
  if (done && tasks) {
    const gone = tasks.remove(done[1]);
    if (!gone) return { say: 'There is no task ' + done[1] + '.' };
    const left = tasks.all().length;
    return { say: 'Finished ' + gone.text + '. ' + left + ' still open.' };
  }
  const task = text.match(/^(?:add )?task:?\s+(.+)$/i) || text.match(/^todo:?\s+(.+)$/i);
  if (task && tasks) {
    const item = task[1].trim().slice(0, 200);
    if (!item) return { say: 'Tell me the task.' };
    const count = tasks.add(item);
    return { say: 'Task added. You have ' + count + ' open task' + (count === 1 ? '' : 's') + '.' };
  }
  if (t === 'tasks' || t === 'my tasks' || t === 'task list') {
    const list = tasks ? tasks.all() : [];
    if (!list.length) return { say: 'No open tasks.' };
    return { say: 'Open tasks: ' + list.map((item, i) => (i + 1) + '. ' + item.text).join(' ') };
  }
  if (t === 'brief me' || t === 'briefing' || t === 'brief') {
    return { say: briefing(store, tasks) };
  }

  if (t === 'forget my notes' && store && store.clear) {
    store.clear();
    return { say: 'Notes cleared from this computer.' };
  }

  const note = text.match(/^(?:take a )?note:?\s+(.+)$/i);
  if (note && store) {
    const count = store.add(note[1].trim());
    return { say: 'Noted. You have ' + count + ' saved note' + (count === 1 ? '' : 's') + '.' };
  }
  if (t.includes('read my notes') || t === 'notes') {
    const notes = store ? store.all() : [];
    if (!notes.length) return { say: 'You have no notes yet.' };
    return { say: 'Your notes: ' + notes.map((n) => n.text).join('. ') + '.' };
  }

  if (t === 'paste' || t === 'read my clipboard' || t === "what's on my clipboard" || t === 'whats on my clipboard') {
    return { say: 'Reading the clipboard.', paste: true };
  }
  const copy = text.match(/^copy\s+(.+)$/i);
  if (copy) {
    const value = copy[1].trim().slice(0, 2000);
    if (!value) return { say: 'Tell me what to copy.' };
    return { say: 'Copied to the clipboard.', copy: value };
  }

  const openApp = t.match(/^open app ([a-z]+)$/);
  if (openApp && APPS[openApp[1]]) {
    return { say: 'Opening ' + openApp[1] + '.', openApp: APPS[openApp[1]] };
  }

  const open = t.match(/^open ([a-z]+)$/);
  if (open && FOLDERS[open[1]]) {
    return { say: 'Opening your ' + open[1] + ' folder.', openPath: FOLDERS[open[1]] };
  }
  if (open && SITES[open[1]]) {
    return { say: 'Opening ' + open[1] + '.', openUrl: SITES[open[1]] };
  }

  const search = t.match(/^(?:search|search for|look up) (.+)$/);
  if (search) {
    const q = search[1].trim();
    return {
      say: 'Searching for ' + q + '.',
      openUrl: 'https://www.bing.com/search?q=' + encodeURIComponent(q),
    };
  }

  return { say: 'I do not know how to do that yet. Say help to hear what I can do.' };
}

module.exports = { createMemoryStore, createFileStore, reply, SITES, FOLDERS, APPS };
