// Sends one test message to a Discord or Slack incoming-webhook URL.
// Resolves to { ok, message }. It never reports success unless the endpoint
// answered with a 2xx status.
export function validateWebhookUrl(raw) {
  let url;
  try {
    url = new URL(String(raw || '').trim());
  } catch {
    return { ok: false, message: 'Enter a full webhook URL.' };
  }
  if (url.protocol !== 'https:') {
    return { ok: false, message: 'The webhook URL must start with https://.' };
  }
  return { ok: true, url: url.toString() };
}

export async function sendTestWebhook(rawUrl, fetchImpl = globalThis.fetch) {
  const checked = validateWebhookUrl(rawUrl);
  if (!checked.ok) return checked;
  const text = 'TrapTrace Explorer test message. No contract trap was observed.';
  try {
    // "content" is read by Discord, "text" by Slack.
    const res = await fetchImpl(checked.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text, text }),
    });
    if (res && res.ok) return { ok: true, message: `Test message accepted (HTTP ${res.status}).` };
    return { ok: false, message: `The webhook answered HTTP ${res ? res.status : 'unknown'}. Nothing was delivered.` };
  } catch {
    return {
      ok: false,
      message: 'The request failed or the browser blocked it (many webhook hosts do not allow browser requests). Delivery is not confirmed.',
    };
  }
}
