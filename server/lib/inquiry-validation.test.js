import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInquiryPayload } from './inquiry-validation.js';

test('accepts a valid inquiry payload', () => {
  const result = validateInquiryPayload({
    customerName: 'Leonard Tsuma',
    customerEmail: 'customer@email.com',
    customerPhone: '+254712345678',
    serviceType: 'AIRPORT_TRANSFER',
    serviceName: 'Airport Transfer',
    bookingDetails: {
      airport: 'Moi International Airport',
      flight_number: 'KQ123',
      arrival_date: '2026-08-20',
      arrival_time: '11:40',
      passengers: 3,
      destination: 'Diani Beach',
    },
    message: 'I would like to book an airport transfer',
  });

  assert.equal(result.ok, true);
  assert.equal(typeof result.inquiryNumber, 'string');
});

test('rejects an invalid payload missing required fields', () => {
  const result = validateInquiryPayload({
    customerName: '',
    customerEmail: 'bad-email',
    serviceType: 'INVALID',
    message: '',
  });

  assert.equal(result.ok, false);
  assert.equal(result.errors.length > 0, true);
});
