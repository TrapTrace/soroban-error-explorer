import test from 'node:test';
import assert from 'node:assert/strict';
import { sendTestWebhook, validateWebhookUrl } from './webhook.js';

test('rejects empty and non-https URLs without calling fetch', async () => {
  let calls = 0;
  const f = async () => { calls++; return { ok: true, status: 200 }; };
  for (const bad of ['', '   ', 'not a url', 'http://example.com/hook']) {
    const r = await sendTestWebhook(bad, f);
    assert.equal(r.ok, false);
  }
  assert.equal(calls, 0);
  assert.equal(validateWebhookUrl('https://discord.com/api/webhooks/1/x').ok, true);
});

test('reports success only for a 2xx answer, and posts JSON', async () => {
  let seen;
  const f = async (url, opts) => { seen = { url, opts }; return { ok: true, status: 204 }; };
  const r = await sendTestWebhook('https://hooks.slack.com/services/a/b/c', f);
  assert.equal(r.ok, true);
  assert.equal(seen.opts.method, 'POST');
  const body = JSON.parse(seen.opts.body);
  assert.ok(body.content && body.text);
});

test('a non-2xx answer is a failure', async () => {
  const r = await sendTestWebhook('https://example.com/h', async () => ({ ok: false, status: 404 }));
  assert.equal(r.ok, false);
  assert.match(r.message, /404/);
});

test('a network error is a failure, never a success', async () => {
  const r = await sendTestWebhook('https://example.com/h', async () => { throw new TypeError('Failed to fetch'); });
  assert.equal(r.ok, false);
  assert.match(r.message, /not confirmed/);
});
