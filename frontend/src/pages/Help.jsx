import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import { FiHelpCircle, FiChevronDown, FiMail, FiMessageSquare, FiInfo } from 'react-icons/fi';

const Help = () => {
  const { showToast } = useToast();

  const [activeFAQ, setActiveFAQ] = useState(null);
  const [supportForm, setSupportForm] = useState({ name: '', email: '', message: '' });

  const faqs = [
    {
      q: 'How does the database fallback architecture work?',
      a: 'ProjectNest runs on an automated dual-database architecture. The server natively communicates with your MySQL server via Sequelize. However, should the MySQL database encounter downtime or connection issues, the server automatically and seamlessly activates a local file-based JSON storage mechanism in your backend/data folder. This ensures your portal remains 100% available without loss of functionality.'
    },
    {
      q: 'Can I export reports and tasks to my device?',
      a: 'Yes, in the Reports tab, you can instantly export your projects roadmap and progress metrics as a formatted PDF (using the client-side jsPDF library) or export your task log spreadsheet as a standard CSV format.'
    },
    {
      q: 'How do I change the interface theme?',
      a: 'You can cycle interface themes (Light Mode, Dark Mode, or Sync with System Preferences) by clicking the theme toggle button next to the notification bell in the top navigation bar, or configure it globally in Settings.'
    },
    {
      q: 'Can I promote other users to Administrators?',
      a: 'If you have the Admin role, you can navigate to the Admin Panel page in the sidebar menu and promote any registered account to the Admin role using the dropdown selector.'
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!supportForm.email || !supportForm.message) {
      showToast('Please specify your email and message', 'warning');
      return;
    }
    showToast('Your message has been queued. Support will respond shortly!', 'success');
    setSupportForm({ name: '', email: '', message: '' });
  };

  const toggleFAQ = (idx) => {
    setActiveFAQ(activeFAQ === idx ? null : idx);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FiHelpCircle className="text-blue-500" />
          Help & Documentation
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Review application guides, frequently asked questions, or contact technical support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* FAQs */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-2">
            <FiInfo className="text-blue-500" /> Frequently Asked Questions
          </h3>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="glass-card rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full p-4 flex items-center justify-between text-left font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                >
                  <span>{faq.q}</span>
                  <FiChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      activeFAQ === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {activeFAQ === idx && (
                  <div className="p-4 pt-0 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/40">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Form */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/30 dark:border-slate-800/40 h-fit space-y-4 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <FiMail className="text-blue-500" /> Contact Support
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Having trouble? Send us a description of your issue, and our team will get back to you shortly.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Your Name</label>
              <input
                type="text"
                value={supportForm.name}
                onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                placeholder="John Doe"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Email Address *</label>
              <input
                type="email"
                value={supportForm.email}
                onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Message *</label>
              <textarea
                value={supportForm.message}
                onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                rows="4"
                className="w-full bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none dark:text-slate-100 resize-none"
                placeholder="Describe your issue..."
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-150"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Help;
