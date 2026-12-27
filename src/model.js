/**
 * Optional local model. Only talks to an address the caller already chose.
 * Returns null when the model is absent, slow, or not a usable reply.
 */

const DEFAULT_SYSTEM = 'You are a concise desktop assistant. Answer in one or two sentences. Do not claim you can see the screen or control the computer.';

function completeWithModel(text, options) {
  const fetchImpl = options && options.fetch;
  const endpoint = options && options.endpoint;
  if (typeof fetchImpl !== 'function' || !endpoint) return Promise.resolve(null);

  const timeoutMs = options.timeoutMs || 4000;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => {
    if (controller) controller.abort();
  }, timeoutMs);

  return fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: controller ? controller.signal : undefined,
    body: JSON.stringify({
      model: options.model || 'llama3.2',
      stream: false,
      messages: [
        { role: 'system', content: DEFAULT_SYSTEM },
        { role: 'user', content: String(text || '').slice(0, 500) },
      ],
    }),
  }).then((response) => {
    if (!response || !response.ok || typeof response.json !== 'function') return null;
    return response.json();
  }).then((data) => {
    const content = data && data.message && data.message.content;
    if (typeof content !== 'string') return null;
    const trimmed = content.trim();
    return trimmed ? trimmed.slice(0, 600) : null;
  }).catch(() => null).finally(() => clearTimeout(timer));
}

function localChatEndpoint(raw) {
  let url;
  try {
    url = new URL(raw || 'http://127.0.0.1:11434');
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost' && url.hostname !== '::1') return null;
  url.pathname = '/api/chat';
  url.search = '';
  url.hash = '';
  return url.toString();
}

function safeModelName(raw) {
  const name = String(raw || 'llama3.2');
  return /^[A-Za-z0-9_.:-]{1,80}$/.test(name) ? name : 'llama3.2';
}

module.exports = { completeWithModel, localChatEndpoint, safeModelName };
