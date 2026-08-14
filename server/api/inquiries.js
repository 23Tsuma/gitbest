import { getSupabaseAdminClient, isSupabaseConfigured } from '../lib/supabase.js';
import { generateInquiryNumber, validateInquiryPayload } from '../lib/inquiry-validation.js';
import { formatCustomerConfirmationTemplate, formatInquiryEmailTemplate, getResendClient } from '../lib/resend.js';

function getRequestBody(req) {
  if (!req.body) return {};
  return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
}

export async function createInquiryRequest(req, res) {
  try {
    const body = getRequestBody(req);
    const validation = validateInquiryPayload(body);

    if (!validation.ok) {
      return res.status(400).json({ ok: false, errors: validation.errors });
    }

    if (!isSupabaseConfigured()) {
      return res.status(500).json({
        ok: false,
        error: 'Supabase is not configured. Please add SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.',
      });
    }

    const adminClient = getSupabaseAdminClient();
    const inquiryNumber = validation.inquiryNumber || generateInquiryNumber();

    const inquiryRecord = {
      inquiry_number: inquiryNumber,
      customer_name: validation.normalized.customerName,
      customer_email: validation.normalized.customerEmail,
      customer_phone: validation.normalized.customerPhone,
      service_type: validation.normalized.serviceType,
      service_name: validation.normalized.serviceName,
      booking_details: validation.normalized.bookingDetails,
      message: validation.normalized.message,
      status: 'NEW',
      priority: 'MEDIUM',
      admin_notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await adminClient.from('inquiries').insert([inquiryRecord]).select().single();
    if (error) {
      return res.status(500).json({ ok: false, error: error.message });
    }

    const resend = getResendClient();
    const dateLabel = validation.normalized.bookingDetails?.arrival_date
      || validation.normalized.bookingDetails?.check_in
      || validation.normalized.bookingDetails?.travel_date
      || validation.normalized.bookingDetails?.date
      || 'Not specified';

    if (resend) {
      const adminEmail = formatInquiryEmailTemplate({
        inquiryNumber,
        customerName: validation.normalized.customerName,
        serviceName: validation.normalized.serviceName,
        dateLabel,
        customerEmail: validation.normalized.customerEmail,
        customerPhone: validation.normalized.customerPhone,
        message: validation.normalized.message,
      });

      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'Kalisana <onboarding@resend.dev>',
        to: process.env.ADMIN_EMAIL || 'festusleonard996@gmail.com',
        subject: adminEmail.subject,
        html: adminEmail.html,
        text: adminEmail.text,
      });

      const customerMail = formatCustomerConfirmationTemplate({
        inquiryNumber,
        serviceName: validation.normalized.serviceName,
        dateLabel,
        customerName: validation.normalized.customerName,
      });

      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'Kalisana <onboarding@resend.dev>',
        to: validation.normalized.customerEmail,
        subject: customerMail.subject,
        html: customerMail.html,
        text: customerMail.text,
      });
    }

    return res.status(201).json({ ok: true, inquiry: data, inquiryNumber });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown server error',
    });
  }
}

export async function getInquiries(req, res) {
  try {
    if (!isSupabaseConfigured()) {
      return res.status(500).json({ ok: false, error: 'Supabase is not configured.' });
    }

    const adminClient = getSupabaseAdminClient();
    const { data, error } = await adminClient.from('inquiries').select('*').order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ ok: false, error: error.message });
    }

    return res.status(200).json({ ok: true, inquiries: data || [] });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error instanceof Error ? error.message : 'Unknown server error' });
  }
}

export async function updateInquiryStatus(req, res) {
  try {
    const { id, status, adminNotes } = req.body || {};
    if (!id || !status) {
      return res.status(400).json({ ok: false, error: 'Inquiry id and status are required.' });
    }
    if (!isSupabaseConfigured()) {
      return res.status(500).json({ ok: false, error: 'Supabase is not configured.' });
    }

    const adminClient = getSupabaseAdminClient();
    const { data, error } = await adminClient.from('inquiries').update({
      status,
      admin_notes: adminNotes || '',
      updated_at: new Date().toISOString(),
    }).eq('id', id).select().single();

    if (error) {
      return res.status(500).json({ ok: false, error: error.message });
    }

    return res.status(200).json({ ok: true, inquiry: data });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error instanceof Error ? error.message : 'Unknown server error' });
  }
}
