import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeInquiryPayload, generateInquiryNumber } from './inquiry-system.js';

test('normalizeInquiryPayload builds a valid inquiry object', () => {
  const payload = normalizeInquiryPayload({
    customerName: 'Leonard Tsuma',
    customerEmail: 'customer@email.com',
    customerPhone: '+254712345678',
    serviceType: 'AIRPORT_TRANSFER',
    serviceName: 'Airport Transfer',
    bookingDetails: { airport: 'MIA', passengers: 3 },
    message: 'I need a transfer from the airport.',
  });

  assert.equal(payload.customerName, 'Leonard Tsuma');
  assert.equal(payload.serviceType, 'AIRPORT_TRANSFER');
  assert.equal(payload.inquiryNumber.startsWith('INQ-'), true);
  assert.equal(payload.bookingDetails.airport, 'MIA');
});

test('generateInquiryNumber returns the expected format', () => {
  const number = generateInquiryNumber(1024);
  assert.equal(number, 'INQ-1024');
});
