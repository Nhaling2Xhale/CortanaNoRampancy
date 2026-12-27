const assert = require('assert');
const { createMemoryStore, reply } = require('./commands');

const store = createMemoryStore();
assert.strictEqual(reply('help', store).say.includes('timer'), true);
assert.strictEqual(reply('hello', store).say.includes('desktop overlay'), true);

const noted = reply('note buy milk', store);
assert.strictEqual(noted.say.includes('1 saved note'), true);
assert.strictEqual(reply('read my notes', store).say.includes('buy milk'), true);

const opened = reply('open github', store);
assert.strictEqual(opened.openUrl, 'https://github.com');

const searched = reply('search electron transparent window', store);
assert.ok(searched.openUrl.startsWith('https://www.bing.com/search?q='));

const timed = reply('timer for 2 seconds', store);
assert.strictEqual(timed.timer.ms, 2000);

const unknown = reply('deploy the satellite', store);
assert.ok(unknown.say.includes('do not know'));

console.log('commands.test.js passed');
