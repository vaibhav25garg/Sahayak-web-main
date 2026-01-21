
import React, { useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

const Contact: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in text-center">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 text-3xl sm:text-4xl">✓</div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 sm:mb-4">Message Sent!</h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-4 sm:mb-6 px-4">
          Thank you for reaching out. Our support team will get back to you within 24 hours.
        </p>
        <Button size="lg" onClick={() => setSubmitted(false)}>Send Another Message</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-1 space-y-4 sm:space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 sm:mb-4">Get in Touch</h1>
            <p className="text-base sm:text-lg text-slate-600">
              Have questions or need support? Our team is here to help you.
            </p>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-start space-x-3 sm:space-x-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">Phone</h4>
                <p className="text-sm sm:text-base text-slate-600">+91 1800-SAHAYAK</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 sm:space-x-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">Email</h4>
                <p className="text-sm sm:text-base text-slate-600 break-words">support@sahayakcircle.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <Card className="p-6 sm:p-8 md:p-10 shadow-xl shadow-indigo-100">
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Your Name</label>
                  <input required type="text" className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm rounded-lg sm:rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Email Address</label>
                  <input required type="email" className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm rounded-lg sm:rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Subject</label>
                <input required type="text" className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm rounded-lg sm:rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Message</label>
                <textarea required className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm rounded-lg sm:rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-28 sm:h-32 resize-none"></textarea>
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto px-8 sm:px-10" isLoading={isSubmitting}>Send Message</Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Contact;
