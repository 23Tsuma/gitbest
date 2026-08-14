const SERVICE_TYPES = new Set([
  'HOLIDAY_HOME',
  'HOTEL',
  'VEHICLE',
  'SGR_TRANSFER',
  'AIRPORT_TRANSFER',
  'SAFARI',
  'EXCURSION',
  'GENERAL_INQUIRY',
]);

export function sanitizeText(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

export function generateInquiryNumber() {
  return `INQ-${Date.now().toString().slice(-6)}`;
}

export function validateInquiryPayload(payload = {}) {
  const errors = [];
  const customerName = sanitizeText(payload.customerName);
  const customerEmail = sanitizeText(payload.customerEmail).toLowerCase();
  const customerPhone = sanitizeText(payload.customerPhone || '');
  const serviceType = sanitizeText(payload.serviceType || '');
  const serviceName = sanitizeText(payload.serviceName || '');
  const message = sanitizeText(payload.message || '');

  if (!customerName) errors.push('Customer name is required.');
  if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    errors.push('A valid customer email is required.');
  }
  if (!customerPhone && serviceType !== 'GENERAL_INQUIRY') {
    errors.push('Customer phone is required for this service.');
  }
  if (!SERVICE_TYPES.has(serviceType)) {
    errors.push('A valid service type is required.');
  }
  if (!serviceName) errors.push('Service name is required.');
  if (!message) errors.push('Message is required.');

  const bookingDetails = payload.bookingDetails && typeof payload.bookingDetails === 'object'
    ? payload.bookingDetails
    : {};

  if (serviceType === 'HOLIDAY_HOME' && (!bookingDetails.property || !bookingDetails.check_in || !bookingDetails.check_out)) {
    errors.push('Holiday home inquiries require property, check-in, and check-out details.');
  }
  if (serviceType === 'HOTEL' && (!bookingDetails.hotel || !bookingDetails.check_in || !bookingDetails.check_out)) {
    errors.push('Hotel inquiries require hotel, check-in, and check-out details.');
  }
  if (serviceType === 'VEHICLE' && (!bookingDetails.vehicle || !bookingDetails.pickup_date || !bookingDetails.return_date)) {
    errors.push('Vehicle inquiries require vehicle, pickup date, and return date.');
  }
  if (serviceType === 'AIRPORT_TRANSFER' && (!bookingDetails.airport || !bookingDetails.arrival_date || !bookingDetails.destination)) {
    errors.push('Airport transfer inquiries require airport, arrival date, and destination.');
  }
  if (serviceType === 'SAFARI' && (!bookingDetails.safari || !bookingDetails.travel_date || !bookingDetails.pickup)) {
    errors.push('Safari inquiries require safari, travel date, and pickup details.');
  }
  if (serviceType === 'EXCURSION' && (!bookingDetails.excursion || !bookingDetails.date)) {
    errors.push('Excursion inquiries require excursion and date details.');
  }

  return {
    ok: errors.length === 0,
    errors,
    inquiryNumber: generateInquiryNumber(),
    normalized: {
      customerName,
      customerEmail,
      customerPhone,
      serviceType,
      serviceName,
      message,
      bookingDetails,
    },
  };
}
