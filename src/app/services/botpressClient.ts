export interface BotpressResponse {
  text: string;
  raw?: any;
  sessionId?: string;
  actions?: Array<{ label: string; kind: string; propertyId?: number; propertyName?: string }>;
}

export async function converseWithBotpress(text: string, sessionId?: string): Promise<BotpressResponse> {
  try {
    const res = await fetch('/api/botpress/converse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sessionId }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const serverMsg = json?.error || json?.message || 'Botpress proxy returned an error';
      return { text: `Assistant proxy error: ${serverMsg}` };
    }
    return { text: json.text || '', raw: json.raw, sessionId: json.sessionId, actions: json.actions || [] };
  } catch (err) {
    const msg = err?.message || String(err);
    return { text: `I\'m having trouble connecting to the assistant right now: ${msg}` };
  }
}
