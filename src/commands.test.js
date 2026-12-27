const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createMemoryStore, createFileStore, reply } = require('./commands');

const store = createMemoryStore();
assert.strictEqual(reply('help', store).say.includes('timer'), true);
assert.strictEqual(reply('hello', store).say.includes('desktop overlay'), true);

const noted = reply('note buy milk', store);
assert.strictEqual(noted.say.includes('1 saved note'), true);
assert.strictEqual(reply('read my notes', store).say.includes('buy milk'), true);
assert.strictEqual(reply('forget my notes', store).say.includes('cleared'), true);
assert.strictEqual(reply('notes', store).say.includes('no notes'), true);

const copied = reply('copy gate code 4412', store);
assert.strictEqual(copied.copy, 'gate code 4412');
assert.strictEqual(reply('paste', store).paste, true);
const folder = reply('open downloads', store);
assert.strictEqual(folder.openPath, 'downloads');
assert.strictEqual(folder.openUrl, undefined);
const opened = reply('open github', store);
assert.strictEqual(opened.openUrl, 'https://github.com');

const searched = reply('search electron transparent window', store);
assert.ok(searched.openUrl.startsWith('https://www.bing.com/search?q='));

const timed = reply('timer for 2 seconds', store);
assert.strictEqual(timed.timer.ms, 2000);

const tasks = createMemoryStore();
const added = reply('task write the report', store, tasks);
assert.strictEqual(added.say.includes('1 open task'), true);
assert.strictEqual(reply('tasks', store, tasks).say.includes('1. write the report'), true);
assert.strictEqual(reply('done 1', store, tasks).say.includes('write the report'), true);
assert.strictEqual(tasks.all().length, 0);
assert.strictEqual(reply('done 1', store, tasks).say.includes('no task 1'), true);
const brief = reply('brief me', store, tasks);
assert.ok(/good (morning|afternoon|evening)/i.test(brief.say));
assert.ok(brief.say.includes('0 open tasks'));
const unknown = reply('deploy the satellite', store);
assert.ok(unknown.say.includes('do not know'));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cnr-'));
const file = path.join(dir, 'notes.json');
const disk = createFileStore(fs, file);
reply('note survive a restart', disk);
const again = createFileStore(fs, file);
assert.strictEqual(again.all()[0].text, 'survive a restart');
reply('forget my notes', again);
assert.strictEqual(again.all().length, 0);

console.log('commands.test.js passed');
