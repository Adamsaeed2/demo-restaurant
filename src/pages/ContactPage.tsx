import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildPortfolioWhatsAppInquiryLink,
  normalizeEgyptianPhone,
  safeExternalUrl,
} from '../utils/format.ts';

export function ContactPage() {
  const { store, lang } = useStore();
  const { settings } = store;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<'phone' | 'other' | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [sentDemoNotice, setSentDemoNotice] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const waHref = buildPortfolioWhatsAppInquiryLink();
  const facebookUrl = safeExternalUrl(settings.socialLinks.facebook);
  const instagramUrl = safeExternalUrl(settings.socialLinks.instagram);
  const tiktokUrl = safeExternalUrl(settings.socialLinks.tiktok);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setErrorField(null);
    setPhoneError(null);
    setSentDemoNotice(false);

    if (companyWebsite.trim().length > 0) {
      return;
    }

    if (!isOnline) {
      setError(
        lang === 'ar'
          ? 'لا يوجد اتصال بالإنترنت حالياً.'
          : 'You are currently offline.',
      );
      setErrorField('other');
      return;
    }

    const rawPhone = phone.trim();
    const normalizedPhone = rawPhone ? normalizeEgyptianPhone(rawPhone) : '';
    if (name.trim().length < 2 || message.trim().length < 5) {
      setError(
        lang === 'ar'
          ? 'يرجى كتابة الاسم ونص الرسالة بشكل واضح.'
          : 'Please enter your name and a clear message.',
      );
      setErrorField('other');
      return;
    }
    if (rawPhone && !normalizedPhone) {
      const msg =
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف مصري صحيح (010 أو 011 أو 012 أو 015) أو تركه فارغاً.'
          : 'Please enter a valid Egyptian mobile number (010, 011, 012, or 015) or leave empty.';
      setPhoneError(msg);
      setError(msg);
      setErrorField('phone');
      return;
    }
    if (normalizedPhone && normalizedPhone !== phone) {
      setPhone(normalizedPhone);
    }

    setSubmitting(true);
    const anchor = document.createElement('a');
    anchor.href = waHref;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setSentDemoNotice(true);
    setName('');
    setPhone('');
    setSubject('');
    setMessage('');
    setSubmitting(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-[#A52D25]">
          {lang === 'ar' ? 'خدمة العملاء والاستفسارات' : 'Customer Inquiries'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#20201E]">
          {lang === 'ar' ? `تواصل مع ${settings.brandNameAr}` : `Contact ${settings.brandNameEn}`}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#20201E] text-[#F6F0E5] rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-bold text-white">
              {lang === 'ar' ? 'قنوات التواصل' : 'Direct Channels'}
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#D5A451] shrink-0 mt-0.5" />
                <p className="text-[#F6F0E5] font-semibold">نموذج تجريبي من تصميم آدم</p>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] w-full py-3 px-4 bg-[#D5A451] hover:bg-[#C49442] text-[#20201E] font-display text-sm font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === 'ar' ? 'مراسلة عبر واتساب' : 'Chat on WhatsApp'}</span>
              </a>
            </div>

            {(facebookUrl || instagramUrl || tiktokUrl) && (
              <div className="pt-4 border-t border-white/10 space-y-2">
                <p className="text-xs text-[#F6F0E5]/65">
                  {lang === 'ar' ? 'حسابات التواصل الرسمية' : 'Official Social Media'}
                </p>
                <div className="flex flex-wrap gap-3 text-xs font-bold text-[#D5A451]">
                  {facebookUrl && (
                    <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      {lang === 'ar' ? 'فيسبوك' : 'Facebook'}
                    </a>
                  )}
                  {instagramUrl && (
                    <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      {lang === 'ar' ? 'إنستغرام' : 'Instagram'}
                    </a>
                  )}
                  {tiktokUrl && (
                    <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      {lang === 'ar' ? 'تيك توك' : 'TikTok'}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#20201E]/10 space-y-5"
        >
          <input
            type="text"
            name="companyWebsite"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
            className="hidden"
          />

          <h2 className="font-display text-xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'أرسل رسالة إلى الإدارة' : 'Send Us a Message'}
          </h2>

          {sentDemoNotice && (
            <div className="p-4 rounded-xl bg-[#F6F0E5] border border-[#D5A451] flex items-start gap-3 text-sm text-[#20201E]">
              <CheckCircle2 className="w-5 h-5 text-[#A52D25] shrink-0 mt-0.5" />
              <p>
                {lang === 'ar'
                  ? 'هذا موقع تجريبي، ولم يتم حفظ أي رسالة. تم فتح واتساب للتواصل المباشر.'
                  : 'This is a demo site and no message was stored. WhatsApp has been opened for direct contact.'}
              </p>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-[#A52D25]/10 border border-[#A52D25]/30 text-sm text-[#A52D25] font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-bold text-[#20201E]">
                {lang === 'ar' ? 'الاسم *' : 'Name *'}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-phone" className="block text-xs font-bold text-[#20201E]">
                {lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
              </label>
              <input
                id="contact-phone"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhone(val);
                  if (!val.trim() || normalizeEgyptianPhone(val) !== null) {
                    setPhoneError(null);
                    if (errorField === 'phone') {
                      setError(null);
                      setErrorField(null);
                    }
                  }
                }}
                onBlur={() => {
                  if (!phone.trim()) {
                    setPhoneError(null);
                    if (errorField === 'phone') {
                      setError(null);
                      setErrorField(null);
                    }
                    return;
                  }
                  const normalized = normalizeEgyptianPhone(phone);
                  if (normalized) {
                    setPhone(normalized);
                    setPhoneError(null);
                    if (errorField === 'phone') {
                      setError(null);
                      setErrorField(null);
                    }
                  } else {
                    setPhoneError(
                      lang === 'ar'
                        ? 'يرجى إدخال رقم هاتف مصري صحيح (010 أو 011 أو 012 أو 015) أو تركه فارغاً.'
                        : 'Please enter a valid Egyptian mobile number (010, 011, 012, or 015) or leave empty.',
                    );
                  }
                }}
                aria-invalid={Boolean(phoneError)}
                className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm text-start tabular-nums focus:outline-none focus:border-[#D5A451]"
              />
              {phoneError && (
                <p role="alert" className="text-xs font-semibold text-[#A52D25]">
                  {phoneError}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-subject" className="block text-xs font-bold text-[#20201E]">
              {lang === 'ar' ? 'الموضوع' : 'Subject'}
            </label>
            <input
              id="contact-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-bold text-[#20201E]">
              {lang === 'ar' ? 'نص الرسالة *' : 'Message *'}
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isOnline}
            className="px-6 py-3 bg-[#A52D25] hover:bg-[#8E251E] disabled:opacity-60 text-white font-display text-sm font-bold rounded-xl inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {!isOnline
                ? lang === 'ar'
                  ? 'لا يوجد اتصال بالإنترنت'
                  : 'Offline'
                : submitting
                  ? lang === 'ar'
                    ? 'جارٍ الإرسال...'
                    : 'Sending...'
                  : lang === 'ar'
                    ? 'إرسال الرسالة'
                    : 'Send Message'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
