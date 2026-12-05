import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, ShieldCheck, ChevronRight, Loader2, AlertCircle } from 'lucide-react';

interface ContactPageProps {
  onNavigate: (path: string) => void;
  onShowToast: (msg: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate, onShowToast }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setSubmitError('Please fill out all fields before submitting.');
      return;
    }
    if (message.trim().length < 10) {
      setSubmitError('Please include a brief description of at least 10 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Unable to submit inquiry right now.');
      }
      setSubmittedRef(data.referenceId || 'CONFIRMED');
      onShowToast('Your message has been logged. Our team typically replies within 24-48 hours.');
    } catch (err: any) {
      const msg = err?.message || 'Network error while submitting form.';
      setSubmitError(msg);
      onShowToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 py-6 sm:py-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-slate-900 hover:underline cursor-pointer">
          Home
        </a>
        <ChevronRight className="h-3 w-3 text-slate-400" />
        <span className="text-slate-900 font-semibold">Contact Us</span>
      </nav>

      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Support &amp; Inquiries</span>
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Contact the YouTikTools Team
        </h1>
        <p className="text-slate-600">
          Have feedback on our calculators, need technical assistance with a media tool, or have copyright and privacy questions? Reach out using the form below or direct email.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact info cards */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
            <Mail className="h-5 w-5 text-red-600" />
            <h2 className="font-bold text-slate-900 text-sm">General &amp; Tool Support</h2>
            <p className="text-xs text-slate-500">
              For calculator formula questions, bug reports, or feature requests:
            </p>
            <a
              href="mailto:support@youtiktools.com"
              className="font-mono text-xs text-red-700 hover:underline pt-1 inline-block"
            >
              support@youtiktools.com
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900 text-sm">Copyright &amp; Privacy</h2>
            <p className="text-xs text-slate-500">
              For DMCA takedown notices or GDPR/privacy requests:
            </p>
            <div className="space-y-1 pt-1 font-mono text-xs">
              <a href="mailto:copyright@youtiktools.com" className="text-slate-800 hover:underline block">
                copyright@youtiktools.com
              </a>
              <a href="mailto:privacy@youtiktools.com" className="text-slate-800 hover:underline block">
                privacy@youtiktools.com
              </a>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
            <strong>Response Window:</strong> Verified inquiries are reviewed and answered within 24 to 48 business hours.
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2">
          <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-xs">
            {submittedRef ? (
              <div className="text-center py-10 space-y-3 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Inquiry Logged ({submittedRef})</h2>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Thank you for writing to YouTikTools. Our support team has recorded your message and will reply to <strong>{email}</strong> within 24–48 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setMessage('');
                  }}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2 text-xs font-medium">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Muhammad Ali"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs outline-none font-medium"
                  >
                    <option value="General Feedback">General Feedback &amp; Ideas</option>
                    <option value="Calculator Formula Question">Calculator Formula / Rule Question</option>
                    <option value="Technical Bug Report">Technical Bug or Error Report</option>
                    <option value="Copyright or DMCA Request">Copyright / DMCA Takedown Request</option>
                    <option value="Privacy Inquiry">Privacy &amp; Data Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your question, tool feedback, or inquiry in detail..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs outline-none resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  <span>{isSubmitting ? 'Submitting...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
