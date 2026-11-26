import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      toast.error('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await userService.submitContact(form);
      toast.success(res.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Get in Touch</h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Have questions about job postings, recruiter accounts, or technical support? Send us a
          note and we will respond promptly.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Email Support</h3>
                <p className="mt-1 text-sm text-slate-600">support@careerbridge.dev</p>
                <p className="text-xs text-slate-400">Replies within 24 hours</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Phone</h3>
                <p className="mt-1 text-sm text-slate-600">+1 (800) 555-0199</p>
                <p className="text-xs text-slate-400">Mon–Fri, 9:00 AM – 6:00 PM PST</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Headquarters</h3>
                <p className="mt-1 text-sm text-slate-600">500 Market Street, Suite 400</p>
                <p className="text-xs text-slate-400">San Francisco, CA 94105</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card p-7 lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-900">Send Us a Message</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Your Name</label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Subject</label>
            <input
              type="text"
              name="subject"
              required
              value={form.subject}
              onChange={handleChange}
              placeholder="How can we help?"
              className="input-field"
            />
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Message</label>
            <textarea
              name="message"
              required
              rows={5}
              value={form.message}
              onChange={handleChange}
              placeholder="Write your inquiry in detail..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-6">
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
