const assert = require('assert');
const { completeWithModel, localChatEndpoint, safeModelName } = require('./model');

function fakeFetch(payload, ok) {
  return function () {
    return Promise.resolve({
      ok: ok !== false,
      json: () => Promise.resolve(payload),
    });
  };
}

completeWithModel('hello', {
  fetch: fakeFetch({ message: { content: '  Hi from the local model.  ' } }),
  endpoint: 'http://127.0.0.1:11434/api/chat',
}).then((text) => {
  assert.strictEqual(text, 'Hi from the local model.');
  return completeWithModel('hello', {
    fetch: () => Promise.reject(new Error('down')),
    endpoint: 'http://127.0.0.1:11434/api/chat',
  });
}).then((missing) => {
  assert.strictEqual(missing, null);
  assert.strictEqual(localChatEndpoint('http://127.0.0.1:11434'), 'http://127.0.0.1:11434/api/chat');
  assert.strictEqual(localChatEndpoint('http://example.com'), null);
  assert.strictEqual(safeModelName('bad name'), 'llama3.2');
  assert.strictEqual(safeModelName('qwen2.5:7b'), 'qwen2.5:7b');
  console.log('model.test.js passed');
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
