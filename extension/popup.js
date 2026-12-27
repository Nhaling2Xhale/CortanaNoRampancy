// CortanaNoRampancy browser extension - MIT (c) 2026 John Warren (Nhaling2Xhale)
const out = document.getElementById('out'), cmd = document.getElementById('cmd'), orb = document.getElementById('orb');

function say(t) {
  out.textContent = t;
  try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t.slice(0, 600))); } catch (e) {}
}

async function activeTab() { const [t] = await chrome.tabs.query({ active: true, currentWindow: true }); return t; }

async function inPage(fn, args = []) {
  const t = await activeTab();
  const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: fn, args });
  return r ? r.result : undefined;
}

// ---- functions that run inside the web page ----
function pageText() { return (document.body.innerText || '').replace(/\s+/g, ' ').trim(); }

function pageInfo() {
  const h = [...document.querySelectorAll('h1,h2,h3')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 8);
  const p = [...document.querySelectorAll('p')].map(e => e.innerText.trim()).filter(s => s.length > 60).slice(0, 3);
  return { title: document.title, h, p, words: (document.body.innerText || '').split(/\s+/).length };
}

function highlight(q) {
  document.querySelectorAll('mark.cnr').forEach(m => m.replaceWith(m.textContent));
  if (!q) return 0;
  const ql = q.toLowerCase(), hits = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const v = w.currentNode, p = v.parentElement;
    if (p && !/SCRIPT|STYLE|NOSCRIPT/.test(p.tagName) && v.nodeValue.toLowerCase().includes(ql)) hits.push(v);
  }
  hits.forEach(v => {
    const i = v.nodeValue.toLowerCase().indexOf(ql), r = document.createRange();
    r.setStart(v, i); r.setEnd(v, i + q.length);
    const m = document.createElement('mark'); m.className = 'cnr'; r.surroundContents(m);
  });
  const f = document.querySelector('mark.cnr'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' });
  return hits.length;
}

function scrollPage(d) { window.scrollBy({ top: d * window.innerHeight * 0.8, behavior: 'smooth' }); }

function fillForm(data) {
  let n = 0;
  document.querySelectorAll('input,textarea').forEach(el => {
    if (el.value || el.type === 'password' || el.type === 'hidden') return;
    const k = [el.name, el.id, el.placeholder, el.autocomplete, el.type].join(' ').toLowerCase();
    for (const [key, val] of Object.entries(data)) {
      if (val && k.includes(key)) { el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); n++; break; }
    }
  });
  return n;
}
// ---- command handling ----
async function run(c) {
  c = (c || '').trim(); const l = c.toLowerCase(); if (!l) return;
  try {
    if (l === 'help') return say('Commands: summarize, read page, find WORD, scroll up or down, search WORDS, open SITE, save note TEXT, notes, clear notes, set my name/email/phone VALUE, fill form, time, date, stop.');
    if (l === 'stop') { speechSynthesis.cancel(); out.textContent = 'Stopped.'; return; }
    if (l.startsWith('summar')) { const i = await inPage(pageInfo); return say(i.title + '. About ' + i.words + ' words. Main sections: ' + (i.h.join('; ') || 'none found') + '. ' + i.p.join(' ')); }
    if (l.startsWith('read')) {
      const t = await inPage(pageText); out.textContent = t.slice(0, 2000); speechSynthesis.cancel();
      (t.match(/.{1,200}(\s|$)/g) || []).slice(0, 40).forEach(s => speechSynthesis.speak(new SpeechSynthesisUtterance(s)));
      return;
    }
    if (l.startsWith('find ')) { const n = await inPage(highlight, [c.slice(5)]); return say('Found ' + n + (n === 1 ? ' match.' : ' matches.')); }
    if (l.startsWith('scroll')) { await inPage(scrollPage, [l.includes('up') ? -1 : 1]); out.textContent = 'Scrolled.'; return; }
    if (l.startsWith('search ')) { chrome.tabs.create({ url: 'https://www.bing.com/search?q=' + encodeURIComponent(c.slice(7)) }); return; }
    if (l.startsWith('open ')) { let u = c.slice(5).trim(); if (!/^https?:/i.test(u)) u = 'https://' + (u.includes('.') ? u : u + '.com'); chrome.tabs.create({ url: u }); return; }
    if (l.startsWith('save note ')) { const { notes = [] } = await chrome.storage.local.get('notes'); notes.push(c.slice(10)); await chrome.storage.local.set({ notes }); return say('Note saved.'); }
    if (l === 'notes') { const { notes = [] } = await chrome.storage.local.get('notes'); return say(notes.length ? notes.map((n, i) => (i + 1) + '. ' + n).join('\n') : 'No notes yet.'); }
    if (l === 'clear notes') { await chrome.storage.local.set({ notes: [] }); return say('Notes cleared.'); }
    const m = l.match(/^set my (name|email|phone) (.+)$/);
    if (m) { const { profile = {} } = await chrome.storage.local.get('profile'); profile[m[1]] = c.slice(c.length - m[2].length); await chrome.storage.local.set({ profile }); return say('Saved your ' + m[1] + '.'); }
    if (l.startsWith('fill')) {
      const { profile = {} } = await chrome.storage.local.get('profile');
      const n = await inPage(fillForm, [{ name: profile.name, email: profile.email, phone: profile.phone, tel: profile.phone }]);
      return say(n ? 'Filled ' + n + ' field' + (n === 1 ? '' : 's') + '. Please check them before you submit.' : 'No empty matching fields found. Use set my name, email or phone first.');
    }
    if (l.includes('time')) return say('It is ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.');
    if (l.includes('date') || l.includes('what day')) return say('Today is ' + new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) + '.');
    say('I did not catch that. Type or say help.');
  } catch (e) {
    say('I cannot act on this page. Browser settings pages and extension stores are off-limits.');
  }
}

document.getElementById('go').onclick = () => run(cmd.value);
cmd.addEventListener('keydown', e => { if (e.key === 'Enter') run(cmd.value); });
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => run(b.dataset.c));
document.getElementById('talk').onclick = () => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return say('Voice input is not available in this browser. Type instead.');
  const r = new R(); r.lang = 'en-US'; orb.classList.add('listening');
  r.onresult = e => { const t = e.results[0][0].transcript; cmd.value = t; run(t); };
  r.onerror = () => say('I could not use the microphone here. Type your command instead.');
  r.onend = () => orb.classList.remove('listening');
  r.start();
};
