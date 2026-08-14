export type InquirySubmissionInput = {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceType?: string;
  serviceId?: string;
  serviceName?: string;
  bookingDetails?: Record<string, unknown>;
  message?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  name?: string;
  service?: string;
  [key: string]: unknown;
};

export async function submitInquiry(payload: InquirySubmissionInput) {
  const response = await fetch('/api/inquiries', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      customerName: payload.customerName ?? payload.fullName ?? payload.name ?? '',
      customerEmail: payload.customerEmail ?? payload.email ?? '',
      customerPhone: payload.customerPhone ?? payload.phone ?? '',
      serviceType: payload.serviceType ?? 'GENERAL_INQUIRY',
      serviceId: payload.serviceId ?? '',
      serviceName: payload.serviceName ?? payload.service ?? 'General Inquiry',
      bookingDetails: payload.bookingDetails ?? {},
      message: payload.message ?? '',
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Inquiry submission failed.');
  }

  return data;
}

export async function fetchInquiries() {
  const response = await fetch('/api/admin/inquiries');
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Unable to load inquiries.');
  }
  return data.inquiries ?? [];
}

export async function fetchInquiryById(id: string) {
  const response = await fetch(`/api/admin/inquiries/${id}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Unable to load inquiry.');
  }
  return data.inquiry;
}

export async function sendInquiryReply(id: string, message: string) {
  const response = await fetch(`/api/admin/inquiries/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Reply failed.');
  }

  return data.inquiry;
}
