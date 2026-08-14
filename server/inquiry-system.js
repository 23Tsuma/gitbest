import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'inquiries.json');
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE;

async function persistToSupabase(records) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return false;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/inquiries`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(records),
    });

    if (!res.ok) {
      console.warn('Supabase sync failed:', await res.text().catch(() => 'unknown error'));
      return false;
    }

    return true;
  } catch (error) {
    console.warn('Supabase sync error:', error instanceof Error ? error.message : error);
    return false;
  }
}

export function generateInquiryNumber(value = 1) {
  return `INQ-${Math.max(1, Number(value) || 1)}`;
}

export function normalizeInquiryPayload(input = {}) {
  const customerName = String(input.customerName ?? input.fullName ?? input.name ?? '').trim();
  const customerEmail = String(input.customerEmail ?? input.email ?? '').trim();
  const customerPhone = String(input.customerPhone ?? input.phone ?? '').trim();
  const serviceType = String(input.serviceType ?? 'GENERAL_INQUIRY').trim().toUpperCase();
  const serviceName = String(input.serviceName ?? input.service ?? 'General Inquiry').trim();
  const bookingDetails = input.bookingDetails && typeof input.bookingDetails === 'object' ? input.bookingDetails : {};
  const message = String(input.message ?? '').trim();

  if (!customerName) {
    throw new Error('Customer name is required.');
  }

  if (!/^\S+@\S+\.\S+$/.test(customerEmail)) {
    throw new Error('A valid email address is required.');
  }

  if (!customerPhone) {
    throw new Error('Phone number is required.');
  }

  if (!serviceType) {
    throw new Error('Service type is required.');
  }

  if (!message) {
    throw new Error('Message is required.');
  }

  const createdAt = new Date().toISOString();

  return {
    id: input.id ?? crypto.randomUUID(),
    inquiryNumber: input.inquiryNumber ?? generateInquiryNumber(input.sequence ?? Date.now() % 900000 + 1000),
    customerName,
    customerEmail,
    customerPhone,
    serviceType,
    serviceId: input.serviceId ?? '',
    serviceName: serviceName || 'General Inquiry',
    bookingDetails,
    message,
    status: input.status ?? 'NEW',
    priority: String(input.priority ?? 'NORMAL').toUpperCase(),
    adminNotes: String(input.adminNotes ?? '').trim(),
    createdAt,
    updatedAt: createdAt,
    messages: Array.isArray(input.messages) ? input.messages : [],
  };
}

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const seed = {
      inquiries: [
        {
          id: crypto.randomUUID(),
          inquiryNumber: 'INQ-1001',
          customerName: 'Demo Guest',
          customerEmail: 'demo@example.com',
          customerPhone: '+254712345678',
          serviceType: 'AIRPORT_TRANSFER',
          serviceId: 'airport-demo',
          serviceName: 'Airport Transfer',
          bookingDetails: {
            airport: 'Moi International Airport',
            arrival_date: '2026-08-20',
            passengers: 2,
            destination: 'Diani Beach',
          },
          message: 'I would like to book a transfer from the airport to Diani.',
          status: 'NEW',
          priority: 'NORMAL',
          adminNotes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [],
        },
      ],
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(seed, null, 2));
  }
}

export async function readInquiries() {
  await ensureDataFile();
  const file = await fs.readFile(DATA_FILE, 'utf8');
  try {
    const parsed = JSON.parse(file);
    return Array.isArray(parsed.inquiries) ? parsed.inquiries : [];
  } catch {
    return [];
  }
}

export async function writeInquiries(inquiries) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify({ inquiries }, null, 2));
  await persistToSupabase(inquiries);
}

export async function saveInquiryRecord(record) {
  const inquiries = await readInquiries();
  const nextSequence = inquiries.reduce((max, item) => {
    const numeric = Number(String(item.inquiryNumber).replace(/\D+/g, '') || 0);
    return Math.max(max, numeric);
  }, 0) + 1;

  const normalized = normalizeInquiryPayload({
    ...record,
    inquiryNumber: record.inquiryNumber ?? generateInquiryNumber(nextSequence),
    sequence: nextSequence,
  });

  inquiries.unshift(normalized);
  await writeInquiries(inquiries);
  return normalized;
}

export async function updateInquiryStatus(id, updates = {}) {
  const inquiries = await readInquiries();
  const index = inquiries.findIndex((inquiry) => inquiry.id === id || inquiry.inquiryNumber === id);

  if (index === -1) {
    throw new Error('Inquiry not found.');
  }

  inquiries[index] = {
    ...inquiries[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await writeInquiries(inquiries);
  return inquiries[index];
}

export async function addInquiryMessage(id, message, senderType = 'ADMIN', senderId = 'admin') {
  const inquiries = await readInquiries();
  const index = inquiries.findIndex((inquiry) => inquiry.id === id || inquiry.inquiryNumber === id);

  if (index === -1) {
    throw new Error('Inquiry not found.');
  }

  const nextMessage = {
    id: crypto.randomUUID(),
    inquiryId: inquiries[index].id,
    senderType,
    senderId,
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
  };

  inquiries[index].messages = [...(Array.isArray(inquiries[index].messages) ? inquiries[index].messages : []), nextMessage];
  inquiries[index].updatedAt = new Date().toISOString();
  inquiries[index].status = 'REPLIED';

  await writeInquiries(inquiries);
  return inquiries[index];
}
