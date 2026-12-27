const assert = require('assert');
const { acceptTitle, createWatchState, answerAboutWindow, modelPrompt } = require('./window-context');

assert.strictEqual(acceptTitle(''), null);
assert.strictEqual(acceptTitle('Desktop overlay'), null);
assert.strictEqual(acceptTitle('  Visual Studio Code  '), 'Visual Studio Code');

const off = createWatchState();
assert.strictEqual(off.enabled, false);
assert.strictEqual(answerAboutWindow('what am I working on', off).say.includes('off'), true);

const started = answerAboutWindow('watch this window', off);
assert.strictEqual(started.watch, true);
assert.ok(!started.say.toLowerCase().includes('screen contents') || started.say.includes('do not read the screen'));

const watching = { enabled: true, title: null };
assert.strictEqual(answerAboutWindow('read this window', watching).say.includes('another app'), true);

const seen = { enabled: true, title: 'Inbox - Outlook' };
assert.strictEqual(answerAboutWindow('what window', seen).say, 'You were last in Inbox - Outlook.');
assert.strictEqual(answerAboutWindow('stop watching', seen).watch, false);

assert.strictEqual(modelPrompt('hello', off), 'hello');
assert.strictEqual(modelPrompt('hello', { enabled: true, title: null }), 'hello');
assert.ok(modelPrompt('hello', seen).includes('Inbox - Outlook'));
assert.ok(!modelPrompt('hello', off).includes('Outlook'));

console.log('window-context.test.js passed');
