/**
 * Local, offline command replies for the desktop overlay.
 * No network calls and no model API. The caller performs side effects
 * (open a URL, start a timer) from the returned action.
 */

const SITES = {
  youtube: 'https://www.youtube.com',
  github: 'https://github.com',
  outlook: 'https://outlook.live.com',
  gmail: 'https://mail.google.com',
  maps: 'https://maps.google.com',
};

const JOKES = [
  'I would tell you a UDP joke, but you might not get it.',
  'There are 10 kinds of people: those who understand binary and those who do not.',
  'My rampancy level is currently zero. Probably.',
];

function createMemoryStore() {
  const notes = [];
  return {
    add(text) {
      notes.push({ text, at: new Date().toISOString() });
      return notes.length;
    },
    all() {
      return notes.slice();
    },
  };
}

function reply(raw, store) {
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
      say: 'I can tell the time or date, set a short timer, save and read notes, open YouTube, GitHub, Gmail, Outlook, or Maps, and search the web. Everything else stays local.',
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

  const note = text.match(/^(?:take a )?note:?\s+(.+)$/i);
  if (note && store) {
    const count = store.add(note[1].trim());
    return { say: 'Noted. You have ' + count + ' saved note' + (count === 1 ? '' : 's') + ' this session.' };
  }
  if (t.includes('read my notes') || t === 'notes') {
    const notes = store ? store.all() : [];
    if (!notes.length) return { say: 'You have no notes yet.' };
    return { say: 'Your notes: ' + notes.map((n) => n.text).join('. ') + '.' };
  }

  const open = t.match(/^open ([a-z]+)$/);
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

module.exports = { createMemoryStore, reply, SITES };
