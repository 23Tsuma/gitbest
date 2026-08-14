import React, { useEffect, useMemo, useState } from 'react';
import { fetchInquiries, fetchInquiryById, sendInquiryReply } from '../services/inquiryApi';

export type AdminInquiry = {
  id: string;
  inquiryNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceType: string;
  serviceName: string;
  bookingDetails: Record<string, unknown>;
  message: string;
  status: string;
  createdAt: string;
  messages?: Array<{
    id: string;
    senderType: string;
    message: string;
    createdAt: string;
  }>;
};

export default function AdminInbox() {
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const list = await fetchInquiries();
      setInquiries(list);
      if (list.length && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const selectedInquiry = useMemo(
    () => inquiries.find((inquiry) => inquiry.id === selectedId) ?? inquiries[0],
    [inquiries, selectedId]
  );

  const handleReply = async () => {
    if (!selectedInquiry || !reply.trim()) return;
    try {
      await sendInquiryReply(selectedInquiry.id, reply.trim());
      setReply('');
      await loadInquiries();
      if (selectedInquiry.id) {
        const updated = await fetchInquiryById(selectedInquiry.id);
        setSelectedId(updated.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reply failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-400">Admin</p>
            <h1 className="mt-2 text-3xl font-bold">Inquiries</h1>
          </div>
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200">
            {inquiries.filter((item) => item.status === 'NEW').length} New
          </span>
        </div>

        {error && <div className="mb-4 rounded border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Inbox</h2>
            </div>

            {loading ? (
              <p className="text-sm text-slate-300">Loading inquiries…</p>
            ) : inquiries.length === 0 ? (
              <p className="text-sm text-slate-300">No inquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inquiry) => (
                  <button
                    key={inquiry.id}
                    type="button"
                    onClick={() => setSelectedId(inquiry.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${selectedInquiry?.id === inquiry.id ? 'border-amber-500/50 bg-amber-500/10' : 'border-white/10 bg-slate-950/50 hover:border-white/20'}`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">{inquiry.inquiryNumber}</span>
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase text-slate-200">{inquiry.status}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">{inquiry.customerName}</p>
                    <p className="text-xs text-slate-300">{inquiry.serviceName}</p>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-slate-400">{new Date(inquiry.createdAt).toLocaleDateString('en-GB')}</p>
                  </button>
                ))}
              </div>
            )}
          </aside>

          {selectedInquiry ? (
            <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Inquiry #{selectedInquiry.inquiryNumber}</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">{selectedInquiry.customerName}</h2>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs uppercase text-emerald-200">
                  {selectedInquiry.status}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Email</p>
                  <p className="mt-2 text-sm text-slate-100">{selectedInquiry.customerEmail}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Phone</p>
                  <p className="mt-2 text-sm text-slate-100">{selectedInquiry.customerPhone}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Service</p>
                  <p className="mt-2 text-sm text-slate-100">{selectedInquiry.serviceName}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400">Date</p>
                  <p className="mt-2 text-sm text-slate-100">{new Date(selectedInquiry.createdAt).toLocaleDateString('en-GB')}</p>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-400">Message</p>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">{selectedInquiry.message}</p>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Conversation</h3>
                <div className="mt-4 space-y-3">
                  {(selectedInquiry.messages ?? []).length === 0 ? (
                    <p className="text-sm text-slate-300">No replies yet.</p>
                  ) : (
                    selectedInquiry.messages?.map((message) => (
                      <div key={message.id} className="rounded-lg border border-white/10 bg-slate-900 p-3">
                        <div className="mb-1 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-slate-400">
                          <span>{message.senderType}</span>
                          <span>{new Date(message.createdAt).toLocaleString('en-GB')}</span>
                        </div>
                        <p className="text-sm text-slate-200">{message.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Reply</h3>
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  rows={5}
                  placeholder="Type your response here..."
                  className="mt-3 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleReply}
                  className="mt-3 rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  Send Reply
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
