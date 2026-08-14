import { Resend } from 'resend';

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export function formatInquiryEmailTemplate({ inquiryNumber, customerName, serviceName, dateLabel, message, customerEmail, customerPhone }) {
  return {
    subject: `🔔 New Booking Inquiry - ${inquiryNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; background: #f8fafc; padding: 24px;">
        <h2 style="margin: 0 0 16px; color: #0f172a;">🔔 New Booking Inquiry</h2>
        <p><strong>Customer:</strong> ${customerName}</p>
        <p><strong>Service:</strong> ${serviceName}</p>
        <p><strong>Date:</strong> ${dateLabel || 'Not specified'}</p>
        <p><strong>Email:</strong> ${customerEmail}</p>
        <p><strong>Phone:</strong> ${customerPhone || 'Not provided'}</p>
        <p><strong>Reference:</strong> ${inquiryNumber}</p>
        <div style="margin: 20px 0; padding: 16px; background: #ffffff; border: 1px solid #e2e7f0; border-radius: 10px;">
          <p style="margin: 0 0 8px;"><strong>Message:</strong></p>
          <p style="margin: 0; white-space: pre-wrap;">${message}</p>
        </div>
        <a href="${process.env.ADMIN_DASHBOARD_URL || '#'}" style="display:inline-block; background:#0f766e; color:#fff; padding:12px 18px; border-radius:8px; text-decoration:none; font-weight:bold;">View Inquiry</a>
      </div>
    `,
    text: `New Booking Inquiry\n\nCustomer: ${customerName}\nService: ${serviceName}\nDate: ${dateLabel || 'Not specified'}\nEmail: ${customerEmail}\nPhone: ${customerPhone || 'Not provided'}\nReference: ${inquiryNumber}\n\nMessage:\n${message}`,
  };
}

export function formatCustomerConfirmationTemplate({ inquiryNumber, serviceName, dateLabel, customerName }) {
  return {
    subject: 'Your inquiry has been received',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; background: #f8fafc; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #0f172a;">✅ Your inquiry has been received</h2>
        <p>Thank you for contacting us, ${customerName}.</p>
        <p><strong>Inquiry #:</strong> ${inquiryNumber}</p>
        <p><strong>Service:</strong> ${serviceName}</p>
        <p><strong>Date:</strong> ${dateLabel || 'Not specified'}</p>
        <p>Our team will review your request and get back to you shortly.</p>
      </div>
    `,
    text: `Your inquiry has been received\n\nThank you for contacting us, ${customerName}.\nInquiry #: ${inquiryNumber}\nService: ${serviceName}\nDate: ${dateLabel || 'Not specified'}\nOur team will review your request and get back to you shortly.`,
  };
}
