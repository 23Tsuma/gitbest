Botpress proxy — configuration & usage
=====================================

This project includes a lightweight proxy that forwards chat requests from the frontend to a Botpress bot instance.

Files
- `server/index.js` — exposes `/api/botpress/converse` and normalizes Botpress replies.

Required environment variables
- `BOTPRESS_API_URL` — Base URL of your Botpress instance (example: `https://bp.example.com`). Do NOT include a trailing slash.
- `BOTPRESS_BOT_ID` — The bot id (slug) you want to converse with (example: `diani-concierge`).
- `BOTPRESS_API_KEY` — Optional. If your Botpress requires a bearer token, set it here.

Optional helpful vars
- `ADMIN_EMAIL`, `RESEND_API_KEY` — already used by the server for email alerts; keep configured as needed.

How the proxy works
- Frontend calls `POST /api/botpress/converse` with JSON `{ text, sessionId? }`.
- The server forwards a POST to `${BOTPRESS_API_URL}/api/v1/bots/${BOTPRESS_BOT_ID}/converse` with a JSON body `{ type: 'text', text, userId }`.
- The proxy attempts to parse Botpress output and extract `text` and `buttons` (actions). Buttons are mapped to the app action schema: `view_property`, `check_availability`, `whatsapp`, or a fallback `view_property` with a URL/propertyName.

Common troubleshooting
- 502 + "Botpress proxy returned an error": check the Botpress URL and bot id. Use the `curl` sample below to inspect the raw Botpress response.
- 401/403: your Botpress instance requires an API key or other auth — set `BOTPRESS_API_KEY`.
- HTML or unexpected body: your `BOTPRESS_API_URL` may be pointing at a login page or a proxy; ensure the path `/api/v1/bots/<botId>/converse` is reachable from the server.

Quick test commands
1) Start the proxy (project root):
```bash
# Windows (cmd)
set BOTPRESS_API_URL=https://your-botpress-host.example
set BOTPRESS_BOT_ID=your-bot-id
set BOTPRESS_API_KEY=optional_api_key
node server/index.js
```

2) Test with curl (from machine that can reach the server):
```bash
curl -X POST http://localhost:3001/api/botpress/converse \
  -H "Content-Type: application/json" \
  -d '{"text":"hello","sessionId":"test-session-1"}'
```

3) If you need to inspect the Botpress raw response, the proxy logs messages to the server console and returns `status` + `body` when Botpress returns non-OK.

Recommended Botpress reply format (for best integration)
- Use message objects with `text` and `buttons` arrays. Buttons can carry either a short string payload (e.g. `VIEW_PROPERTY:7`) or a JSON payload with `action` & `propertyId`.

Example Botpress output snippet
```json
{
  "output": [
    { "type": "message", "text": "Here are some options:", "buttons": [
      { "title": "View Mum's Backpackers", "payload": "VIEW_PROPERTY:1" },
      { "title": "Check availability for Bahari Dhow", "payload": "CHECK_AVAILABILITY:7" },
      { "title": "Chat on WhatsApp", "payload": "{ \"action\": \"whatsapp\", \"url\": \"https://wa.me/254792850349\" }" }
    ] }
  ]
}
```

Next steps
- If you want, I can export the entire `KNOWLEDGE_BASE` into a JSON file ready to import into Botpress, or generate sample flow nodes that include the suggested buttons/payloads.
