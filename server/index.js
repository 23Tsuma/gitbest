import http from 'node:http';
import { URL } from 'node:url';
import { readInquiries, saveInquiryRecord, addInquiryMessage, updateInquiryStatus, normalizeInquiryPayload } from './inquiry-system.js';

const PORT = Number(process.env.PORT || 3001);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const RESEND_API_KEY = process.env.RESEND_API_KEY;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

async function sendResendEmail({ to, subject, html, text }) {
  if (!RESEND_API_KEY) {
    return { ok: true, skipped: true };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Kalisana <noreply@resend.dev>',
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Resend email failed: ${res.status} ${errorText}`);
  }

  return { ok: true, skipped: false };
}

async function handleInquirySubmission(body) {
  const normalized = normalizeInquiryPayload({
    ...body,
    customerName: body.customerName ?? body.fullName ?? body.name ?? '',
    customerEmail: body.customerEmail ?? body.email ?? '',
    customerPhone: body.customerPhone ?? body.phone ?? '',
    serviceType: body.serviceType ?? 'GENERAL_INQUIRY',
    serviceName: body.serviceName ?? body.service ?? 'General Inquiry',
    bookingDetails: body.bookingDetails ?? {},
    message: body.message ?? '',
  });

  const record = await saveInquiryRecord(normalized);

  const adminSubject = `🔔 New Booking Inquiry - ${record.serviceName}`;
  const customerSubject = `Your inquiry has been received - ${record.inquiryNumber}`;

  await Promise.allSettled([
    sendResendEmail({
      to: ADMIN_EMAIL,
      subject: adminSubject,
      text: `Customer: ${record.customerName}\nService: ${record.serviceName}\nInquiry: ${record.inquiryNumber}\nEmail: ${record.customerEmail}\nPhone: ${record.customerPhone}\nMessage: ${record.message}`,
      html: `<p><strong>Customer:</strong> ${record.customerName}</p><p><strong>Service:</strong> ${record.serviceName}</p><p><strong>Inquiry:</strong> ${record.inquiryNumber}</p><p><strong>Email:</strong> ${record.customerEmail}</p><p><strong>Phone:</strong> ${record.customerPhone}</p><p><strong>Message:</strong> ${record.message}</p>`,
    }),
    sendResendEmail({
      to: record.customerEmail,
      subject: customerSubject,
      text: `Thank you for contacting us. Your inquiry ${record.inquiryNumber} has been received. Our team will review it shortly.`,
      html: `<h2>Your inquiry has been received</h2><p>Reference: <strong>${record.inquiryNumber}</strong></p><p>Service: ${record.serviceName}</p><p>Our team will review your request and get back to you shortly.</p>`,
    }),
  ]);

  return record;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (url.pathname === '/api/health') {
    sendJson(res, 200, { ok: true, status: 'healthy' });
    return;
  }

  // Proxy to Botpress Converse API
  if (url.pathname === '/api/botpress/converse' && req.method === 'POST') {
    try {
      const body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => (data += chunk));
        req.on('end', () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch (err) {
            reject(new Error('Invalid JSON payload.'));
          }
        });
      });

      const BOTPRESS_API_URL = process.env.BOTPRESS_API_URL;
      const BOTPRESS_BOT_ID = process.env.BOTPRESS_BOT_ID;
      const BOTPRESS_API_KEY = process.env.BOTPRESS_API_KEY;

      if (!BOTPRESS_API_URL || !BOTPRESS_BOT_ID) {
        const msg = 'Botpress not configured. Set BOTPRESS_API_URL and BOTPRESS_BOT_ID.';
        console.error('[botpress proxy] missing config:', { BOTPRESS_API_URL: !!BOTPRESS_API_URL, BOTPRESS_BOT_ID: !!BOTPRESS_BOT_ID });
        sendJson(res, 500, { ok: false, error: msg });
        return;
      }

      const { text, sessionId, userId } = body;
      const target = `${BOTPRESS_API_URL.replace(/\/$/, '')}/api/v1/bots/${BOTPRESS_BOT_ID}/converse`;

      const fetchOptions = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'text', text: String(text || ''), userId: sessionId || userId || `user_${Date.now()}` }),
      };

      if (BOTPRESS_API_KEY) {
        fetchOptions.headers.Authorization = `Bearer ${BOTPRESS_API_KEY}`;
      }

      console.log('[botpress proxy] POST to', target, 'user:', sessionId ? sessionId : 'anon');
      const bpRes = await fetch(target, fetchOptions);
      const bpText = await bpRes.text().catch(() => '');
      let bpJson = {};
      try { bpJson = bpText ? JSON.parse(bpText) : {}; } catch (e) { bpJson = { rawText: bpText }; }
      if (!bpRes.ok) {
        console.error('[botpress proxy] botpress returned', bpRes.status, bpText);
        // Return Botpress status and body to the client for debugging
        sendJson(res, 502, { ok: false, error: 'Botpress proxy returned an error', status: bpRes.status, body: bpText });
        return;
      }

      // Normalize response: try to extract textual reply and actions
      let replyText = '';
      let actions = [];
      if (bpJson && typeof bpJson === 'object') {
        // Common textual fields
        if (bpJson.output && Array.isArray(bpJson.output) && bpJson.output.length > 0) {
          replyText = bpJson.output.map(o => (o.text || o.title || '')).join('\n');
          // Check for buttons inside output items
          for (const o of bpJson.output) {
            if (o.buttons && Array.isArray(o.buttons)) {
              for (const b of o.buttons) actions.push(b);
            }
            if (o.payload && typeof o.payload === 'object' && Array.isArray(o.payload.buttons)) {
              for (const b of o.payload.buttons) actions.push(b);
            }
          }
        } else if (bpJson.responses && Array.isArray(bpJson.responses)) {
          replyText = bpJson.responses.map(r => r.text || r.title || '').join('\n');
          for (const r of bpJson.responses) if (r.buttons) actions.push(...r.buttons);
        } else if (bpJson.type === 'message' && bpJson.payload && bpJson.payload.text) {
          replyText = bpJson.payload.text;
          if (bpJson.payload.buttons) actions.push(...bpJson.payload.buttons);
        } else if (bpJson.message) {
          replyText = String(bpJson.message);
        }
        // Some Botpress setups return messages array
        if (Array.isArray(bpJson.messages)) {
          for (const m of bpJson.messages) {
            if (m.text) replyText += (replyText ? '\n' : '') + m.text;
            if (m.buttons) actions.push(...m.buttons);
          }
        }
      }

      // Attempt to map raw button objects to app actions
      const mappedActions = [];
      for (const b of actions) {
        try {
          const label = b.title || b.label || b.text || "Action";
          // Button may include url, payload or value
          const url = b.url || b.href || (b.payload && b.payload.url) || null;
          const payload = b.payload ?? b.value ?? b.data ?? null;

          // whatsapp link
          if (url && typeof url === 'string' && url.includes('wa.me')) {
            mappedActions.push({ label, kind: 'whatsapp' });
            continue;
          }

          // direct property link in url
          if (url && typeof url === 'string' && /\/property\//.test(url)) {
            const m = url.match(/\/property\/(\d+)/);
            if (m) mappedActions.push({ label, kind: 'view_property', propertyId: Number(m[1]) });
            else mappedActions.push({ label, kind: 'view_property', propertyName: url });
            continue;
          }

          // payload as string like VIEW_PROPERTY:123 or CHECK_AVAILABILITY:123
          if (typeof payload === 'string') {
            const s = payload;
            const matchView = s.match(/VIEW_PROPERTY:(\d+)/i);
            const matchCheck = s.match(/CHECK_AVAILABILITY:(\d+)/i);
            if (matchView) {
              mappedActions.push({ label, kind: 'view_property', propertyId: Number(matchView[1]) });
              continue;
            }
            if (matchCheck) {
              mappedActions.push({ label, kind: 'check_availability', propertyId: Number(matchCheck[1]) });
              continue;
            }
            // raw numeric id
            if (/^\d+$/.test(s)) {
              mappedActions.push({ label, kind: 'view_property', propertyId: Number(s) });
              continue;
            }
          }

          // payload as object
          if (payload && typeof payload === 'object') {
            if (payload.action === 'view_property' && payload.propertyId) {
              mappedActions.push({ label, kind: 'view_property', propertyId: Number(payload.propertyId) });
              continue;
            }
            if (payload.action === 'check_availability' && payload.propertyId) {
              mappedActions.push({ label, kind: 'check_availability', propertyId: Number(payload.propertyId) });
              continue;
            }
            if (payload.url && typeof payload.url === 'string' && payload.url.includes('wa.me')) {
              mappedActions.push({ label, kind: 'whatsapp' });
              continue;
            }
          }

          // fallback: if url present but unrecognized
          if (url) mappedActions.push({ label, kind: 'view_property', propertyName: url });
        } catch (e) {
          // ignore malformed button
        }
      }

      // Fallback to stringified body
      if (!replyText && typeof bpJson === 'string') replyText = bpJson;
      if (!replyText) replyText = 'Sorry, I could not reach the bot. Please try again later.';

      sendJson(res, 200, { ok: true, text: replyText, raw: bpJson, sessionId: sessionId || userId, actions: mappedActions });
    } catch (error) {
      console.error('[botpress proxy] error:', error);
      sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'Botpress proxy error' });
    }
    return;
  }

  if (url.pathname === '/api/inquiries' && req.method === 'POST') {
    try {
      const body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => {
          data += chunk;
          if (data.length > 1_000_000) {
            reject(new Error('Request payload too large.'));
          }
        });
        req.on('end', () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch (error) {
            reject(new Error('Invalid JSON payload.'));
          }
        });
      });

      const record = await handleInquirySubmission(body);
      sendJson(res, 200, { ok: true, inquiry: record, inquiryNumber: record.inquiryNumber });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : 'Submission failed.' });
    }
    return;
  }

  if (url.pathname === '/api/admin/inquiries' && req.method === 'GET') {
    try {
      const inquiries = await readInquiries();
      sendJson(res, 200, { ok: true, inquiries });
    } catch (error) {
      sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'Unable to load inquiries.' });
    }
    return;
  }

  const adminMatch = url.pathname.match(/^\/api\/admin\/inquiries\/([^/]+)$/);

  if (adminMatch && req.method === 'GET') {
    try {
      const inquiries = await readInquiries();
      const inquiry = inquiries.find((item) => item.id === adminMatch[1] || item.inquiryNumber === adminMatch[1]);
      if (!inquiry) {
        sendJson(res, 404, { ok: false, error: 'Inquiry not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, inquiry });
    } catch (error) {
      sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : 'Unable to load inquiry.' });
    }
    return;
  }

  if (adminMatch && req.method === 'POST') {
    try {
      const body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => {
          data += chunk;
        });
        req.on('end', () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch (error) {
            reject(new Error('Invalid JSON payload.'));
          }
        });
      });

      const message = String(body.message ?? '').trim();
      if (!message) {
        sendJson(res, 400, { ok: false, error: 'Reply message is required.' });
        return;
      }

      const inquiry = await addInquiryMessage(adminMatch[1], message, 'ADMIN', 'admin');
      await sendResendEmail({
        to: inquiry.customerEmail,
        subject: `Reply on your inquiry ${inquiry.inquiryNumber}`,
        text: message,
        html: `<p>${message}</p>`,
      });

      sendJson(res, 200, { ok: true, inquiry });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error instanceof Error ? error.message : 'Reply failed.' });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Route not found.' });
});

server.listen(PORT, () => {
  console.log(`Kalisana inquiry API running on http://localhost:${PORT}`);
});
