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
