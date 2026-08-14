export const SERVICE_EMAIL_ADDRESS = "info@monikasafaris.com";

export type SendEmailResult = { ok: boolean; error?: string; inquiryNumber?: string };

export type ServiceEmailPayload = {
  subject: string;
  fields: Record<string, string>;
};

function buildMessage(fields: Record<string, string>): string {
  return Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

function getField(fields: Record<string, string>, keys: string[]) {
  for (const key of keys) {
    const value = fields[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function mapServiceType(subject: string) {
  const normalized = subject.toUpperCase();
  if (normalized.includes("AIRPORT")) return "AIRPORT_TRANSFER";
  if (normalized.includes("SGR")) return "SGR_TRANSFER";
  if (normalized.includes("SAFARI")) return "SAFARI";
  if (normalized.includes("EXCURSION")) return "EXCURSION";
  if (normalized.includes("HOTEL")) return "HOTEL";
  if (normalized.includes("VEHICLE")) return "VEHICLE";
  if (normalized.includes("PROPERTY") || normalized.includes("HOLIDAY")) return "HOLIDAY_HOME";
  return "GENERAL_INQUIRY";
}

export async function sendServiceEmail(payload: ServiceEmailPayload): Promise<SendEmailResult> {
  const fields = payload.fields;
  const serviceType = mapServiceType(payload.subject);
  const customerName = getField(fields, ["fullName", "leadGuestName", "leadExplorer", "name", "customerName", "Your Name"]);
  const customerEmail = getField(fields, ["email", "customerEmail", "Email Address", "Email"]);
  const customerPhone = getField(fields, ["phone", "contactNumber", "phoneNumber", "Phone Number", "telephone", "WhatsApp"]);
  const message = getField(fields, ["message", "details", "specialRequests", "notes", "Message"]);

  const body = {
    customerName,
    customerEmail,
    customerPhone,
    serviceType,
    serviceName: payload.subject.replace(/\s*Service Request$/i, "").trim() || "General Inquiry",
    bookingDetails: { ...fields },
    message: message || buildMessage(fields),
  };

  try {
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      const error = data?.error || `HTTP ${res.status}`;
      return { ok: false, error: error.slice(0, 200) };
    }

    return { ok: true, inquiryNumber: data.inquiryNumber || data.inquiry?.inquiryNumber };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export function buildServiceMailtoFallback(payload: ServiceEmailPayload): string {
  const subject = payload.subject;
  const bodyLines = Object.entries(payload.fields).map(([key, value]) => `${key}: ${value}`);
  const body = [subject, "", ...bodyLines].join("\n");
  return `mailto:${SERVICE_EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
