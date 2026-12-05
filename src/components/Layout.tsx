import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  Menu as MenuIcon,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useStore } from '../context/StoreContext.tsx';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall.ts';
import {
  buildPortfolioWhatsAppInquiryLink,
  calculateCartItemUnitTotal,
  calculateCartSubtotal,
  formatPrice,
  formatRemovedIngredientLabel,
  isRestaurantOpenNow,
  safeExternalUrl,
} from '../utils/format.ts';
import { ResilientImage } from './ResilientImage.tsx';

function BrandCrest({ logoUrl, brandName }: { logoUrl?: string; brandName?: string }) {
  if (logoUrl && (logoUrl.startsWith('http') || logoUrl.startsWith('/'))) {
    return (
      <img
        src={logoUrl}
        alt={brandName || 'شعار المطعم'}
        width={32}
        height={32}
        decoding="async"
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-[#D5A451]/40 shrink-0"
      />
    );
  }
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 text-[#D5A451]"
      aria-hidden="true"
    >
      <path
        d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16 8.5C12.8 11.4 11 14.3 11 17.2C11 20 13.2 22 16 22C18.8 22 21 20 21 17.2C21 14.3 19.2 11.4 16 8.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="16" cy="16.5" r="2" fill="currentColor" />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    store,
    lang,
    setLang,
    currentPath,
    navigate,
    cart,
    cartCount,
    cartBumpKey,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    removeFromCart,
    updateCartQuantity,
    updateCartItemNotes,
    toasts,
    dismissToast,
  } = useStore();

  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const { settings, branches } = store;
  const pathOnly = currentPath.split('?')[0];
  const openStatus = isRestaurantOpenNow(settings, branches[0]);

  const navItems = [
    { path: '/', labelAr: 'الرئيسية', labelEn: 'Home' },
    { path: '/menu', labelAr: 'المنيو', labelEn: 'Menu' },
    { path: '/offers', labelAr: 'العروض', labelEn: 'Offers' },
    { path: '/about', labelAr: 'من نحن', labelEn: 'About' },
    { path: '/contact', labelAr: 'تواصل معنا', labelEn: 'Contact' },
  ];

  const subtotal = calculateCartSubtotal(cart);
  const showStickyCartBar = pathOnly !== '/cart' && !isCartDrawerOpen && cartCount > 0;
  const announcementText = lang === 'ar' ? settings.announcementAr : settings.announcementEn;

  const facebookUrl = safeExternalUrl(settings.socialLinks.facebook);
  const instagramUrl = safeExternalUrl(settings.socialLinks.instagram);
  const tiktokUrl = safeExternalUrl(settings.socialLinks.tiktok);
  const hasSocialLinks = Boolean(facebookUrl || instagramUrl || tiktokUrl);

  const inquiryWaHref = buildPortfolioWhatsAppInquiryLink();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--brand-cream)] text-[var(--brand-primary)] overflow-x-hidden">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-[#A52D25] text-white text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2 no-print">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            {lang === 'ar'
              ? 'أنت غير متصل بالإنترنت حالياً — يمكنك تصفح المنيو المحفوظ وسيتم إرسال الطلب عند عودة الاتصال.'
              : 'You are currently offline — browsing cached menu.'}
          </span>
        </div>
      )}

      {/* Slim Announcement Bar */}
      {!announcementDismissed && (
        <div className="bg-[var(--brand-primary)] text-[var(--brand-cream)] border-b border-[var(--brand-gold)]/25 text-xs no-print">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-9 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0 truncate">
              <span
                className={`inline-flex items-center gap-1.5 font-bold shrink-0 ${
                  openStatus.isOpen ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    openStatus.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
                />
                <span>{lang === 'ar' ? openStatus.labelAr : openStatus.labelEn}</span>
              </span>
              <span className="text-[var(--brand-gold)]" aria-hidden="true">
                ·
              </span>
              <span className="truncate text-[var(--brand-cream)]/90">{announcementText}</span>
              <span className="hidden md:inline text-[var(--brand-gold)]" aria-hidden="true">
                ·
              </span>
              <a
                href={inquiryWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 text-[var(--brand-gold)] hover:underline whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
              </a>
              {settings.workingHoursConfirmed && (
                <>
                  <span className="hidden lg:inline text-[var(--brand-gold)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="hidden lg:inline-flex items-center gap-1.5 text-[var(--brand-cream)]/85 whitespace-nowrap shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[var(--brand-gold)]" />
                    <span>{lang === 'ar' ? settings.workingHoursAr : settings.workingHoursEn}</span>
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              className="p-1.5 text-[var(--brand-cream)]/70 hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label={lang === 'ar' ? 'إغلاق التنبيه' : 'Close announcement'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[var(--brand-primary)]/95 backdrop-blur-md text-[var(--brand-cream)] border-b border-[var(--brand-gold)]/20 no-print">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-2 min-w-0 flex-1 lg:flex-initial">
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 sm:gap-2 min-w-0 max-w-full text-sm sm:text-xl font-display font-bold text-[var(--brand-cream)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-gold)] rounded min-h-[36px] sm:min-h-[40px]"
            >
              <BrandCrest
                logoUrl={settings.logoUrl}
                brandName={lang === 'ar' ? settings.brandNameAr : settings.brandNameEn}
              />
              <span className="truncate">{lang === 'ar' ? settings.brandNameAr : settings.brandNameEn}</span>
            </button>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/35 text-[10px] font-semibold text-[var(--brand-gold)] whitespace-nowrap shrink-0">
              نموذج تجريبي من تصميم آدم
            </span>
          </div>

          {/* Primary Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-5 text-sm font-medium"
            aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
          >
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? pathOnly === '/'
                  : pathOnly === item.path || pathOnly.startsWith(`${item.path}/`);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[var(--brand-gold)] border-[var(--brand-gold)]'
                      : 'text-[var(--brand-cream)]/85 border-transparent hover:text-[var(--brand-gold)]'
                  }`}
                >
                  {lang === 'ar' ? item.labelAr : item.labelEn}
                </button>
              );
            })}
          </nav>

          {/* Actions: Install (sm+), Cart, Lang, Menu */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={() => void install()}
                className="hidden sm:inline-flex min-h-[40px] px-2.5 py-2 text-xs font-semibold text-[var(--brand-gold)] border border-[var(--brand-gold)]/35 rounded-lg hover:bg-[var(--brand-gold)]/10 transition-colors items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تثبيت' : 'Install'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3.5 py-1.5 sm:py-2 bg-[var(--brand-gold)] text-[var(--brand-primary)] hover:opacity-90 rounded-lg text-xs sm:text-sm font-bold transition-opacity flex items-center gap-1 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={lang === 'ar' ? `السلة (${cartCount})` : `Cart (${cartCount})`}
            >
              <m.span
                key={`hdr-icon-${cartBumpKey}`}
                initial={cartBumpKey > 0 ? { scale: 1.28 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="inline-flex items-center"
              >
                <ShoppingBag className="w-4 h-4" />
              </m.span>
              <span className="hidden sm:inline">{lang === 'ar' ? 'السلة' : 'Cart'}</span>
              <m.span
                key={`hdr-count-${cartBumpKey}`}
                initial={cartBumpKey > 0 ? { scale: 1.25 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="px-1.5 py-0.5 bg-[var(--brand-primary)] text-[var(--brand-cream)] rounded text-[11px] sm:text-xs tabular-nums leading-none"
              >
                {cartCount}
              </m.span>
            </button>

            {settings.englishEnabled && (
              <button
                type="button"
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="min-h-[36px] sm:min-h-[40px] min-w-[36px] sm:min-w-0 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-[var(--brand-cream)]/85 hover:text-[var(--brand-gold)] border border-[var(--brand-cream)]/15 rounded-lg transition-colors flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
                title={lang === 'ar' ? 'EN' : 'عربي'}
              >
                <Globe className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-gold)]" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'EN' : 'عربي'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] p-1.5 sm:p-2 flex items-center justify-center shrink-0 text-[var(--brand-cream)] hover:text-[var(--brand-gold)] rounded-lg border border-[var(--brand-cream)]/15 cursor-pointer"
              aria-label={lang === 'ar' ? 'فتح القائمة' : 'Toggle menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer (Public Routes Only) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[var(--brand-primary)] border-t border-[var(--brand-gold)]/15 px-4 py-4 space-y-1">
            <div className="px-3 py-2 mb-1 flex items-center justify-between text-xs border-b border-white/10">
              <span className={openStatus.isOpen ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {lang === 'ar' ? openStatus.labelAr : openStatus.labelEn}
              </span>
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="text-[var(--brand-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
                </button>
              )}
            </div>

            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? pathOnly === '/'
                  : pathOnly === item.path || pathOnly.startsWith(`${item.path}/`);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--brand-gold)]/15 text-[var(--brand-gold)]'
                      : 'text-[var(--brand-cream)]/90 hover:bg-white/5'
                  }`}
                >
                  {lang === 'ar' ? item.labelAr : item.labelEn}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Floating WhatsApp Button (Hidden on Cart, lifted cleanly above Sticky Cart Bar) */}
      {pathOnly !== '/cart' && !isCartDrawerOpen && (
        <div
          className={`fixed start-4 sm:start-6 z-30 flex flex-col gap-2.5 no-print transition-[bottom] duration-200 ${
            showStickyCartBar
              ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <a
            href={inquiryWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
            aria-label={lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
            title={lang === 'ar' ? 'واتساب' : 'WhatsApp'}
          >
            <MessageCircle className="w-6 h-6" />
          </a>
        </div>
      )}

      {/* Sticky Bottom Cart Bar (Slides up when cart has items; hidden on /cart) */}
      <AnimatePresence>
        {showStickyCartBar && (
          <m.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 inset-x-0 z-40 bg-[var(--brand-primary)]/95 backdrop-blur-md text-[var(--brand-cream)] border-t border-[var(--brand-gold)]/30 shadow-2xl pb-[env(safe-area-inset-bottom)] no-print"
            role="region"
            aria-label={lang === 'ar' ? 'ملخص السلة السريع' : 'Quick Cart Summary'}
          >
            <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <m.span
                  key={`bar-icon-${cartBumpKey}`}
                  initial={cartBumpKey > 0 ? { scale: 1.24 } : false}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="w-9 h-9 rounded-lg bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/35 text-[var(--brand-gold)] flex items-center justify-center shrink-0"
                >
                  <ShoppingBag className="w-4 h-4" />
                </m.span>
                <p className="font-display text-xs sm:text-sm font-bold text-[var(--brand-cream)] truncate tabular-nums">
                  {lang === 'ar' ? 'عرض السلة' : 'View Cart'} (
                  <m.span
                    key={`bar-count-${cartBumpKey}`}
                    initial={cartBumpKey > 0 ? { scale: 1.28 } : false}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="inline-block text-[var(--brand-gold)]"
                  >
                    {cartCount}
                  </m.span>
                  ) · {formatPrice(subtotal, lang, settings)}
                </p>
              </div>

              <m.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.1 }}
                onClick={() => setIsCartDrawerOpen(true)}
                className="min-h-[42px] px-4 sm:px-5 py-2 bg-[var(--brand-accent)] hover:opacity-90 text-white font-display text-xs sm:text-sm font-bold rounded-xl transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'ar' ? 'عرض السلة' : 'View Cart'}
              </m.button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Global Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className={`fixed end-4 sm:end-6 z-50 flex flex-col gap-2 max-w-xs sm:max-w-sm no-print transition-[bottom] duration-200 ${
            showStickyCartBar
              ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom))]'
          }`}
          aria-live="polite"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <m.div
                key={t.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={`px-4 py-3 rounded-xl shadow-xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${
                  t.type === 'error'
                    ? 'bg-[#A52D25] text-white border-white/20'
                    : 'bg-[var(--brand-primary)] text-[var(--brand-cream)] border-[var(--brand-gold)]/40'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {t.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-gold)] shrink-0" />
                  )}
                  <span className="truncate">{t.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Footer */}
      <footer
        className={`bg-[var(--brand-primary)] text-[var(--brand-cream)] border-t border-[var(--brand-gold)]/25 mt-16 no-print ${
          showStickyCartBar ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))]' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandCrest
                logoUrl={settings.logoUrl}
                brandName={lang === 'ar' ? settings.brandNameAr : settings.brandNameEn}
              />
              <span className="font-display text-xl font-bold text-[var(--brand-cream)]">
                {lang === 'ar' ? settings.brandNameAr : settings.brandNameEn}
              </span>
            </div>
            <p className="text-sm text-[var(--brand-cream)]/75 leading-relaxed">
              {lang === 'ar' ? settings.content.heroDescAr : settings.content.heroDescEn}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  openStatus.isOpen ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              <span className="font-semibold">
                {lang === 'ar' ? openStatus.labelAr : openStatus.labelEn}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[var(--brand-gold)]">
              {lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--brand-cream)]/80">
              {navItems.map((item) => (
                <li key={item.path}>
                  <button
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="hover:text-[var(--brand-gold)] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? item.labelAr : item.labelEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[var(--brand-gold)]">
              {lang === 'ar' ? 'بيانات التواصل' : 'Contact Details'}
            </h3>
            <div className="space-y-2.5 text-sm text-[var(--brand-cream)]/80">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[var(--brand-gold)] shrink-0 mt-1" />
                <span>نموذج تجريبي من تصميم آدم</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[var(--brand-gold)] shrink-0" />
                <a
                  href={inquiryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--brand-gold)] transition-colors"
                >
                  {lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[var(--brand-gold)] shrink-0 mt-1" />
                <span>
                  {lang === 'ar' ? settings.workingHoursAr : settings.workingHoursEn}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-[var(--brand-gold)]">
              {lang === 'ar' ? 'الطلبات والسياسات' : 'Ordering & Policies'}
            </h3>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="w-full py-2.5 px-4 bg-[var(--brand-accent)] hover:opacity-90 text-white text-sm font-semibold rounded-lg transition-opacity cursor-pointer"
              >
                {lang === 'ar' ? 'مراجعة السلة وإتمام الطلب' : 'Review Cart & Checkout'}
              </button>

              {hasSocialLinks && (
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-[var(--brand-cream)]/80">
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-gold)] underline"
                    >
                      {lang === 'ar' ? 'فيسبوك' : 'Facebook'}
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-gold)] underline"
                    >
                      {lang === 'ar' ? 'إنستغرام' : 'Instagram'}
                    </a>
                  )}
                  {tiktokUrl && (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--brand-gold)] underline"
                    >
                      {lang === 'ar' ? 'تيك توك' : 'TikTok'}
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[var(--brand-cream)]/70 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="hover:text-[var(--brand-gold)] cursor-pointer"
                >
                  {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="hover:text-[var(--brand-gold)] cursor-pointer"
                >
                  {lang === 'ar' ? 'الشروط والأحكام' : 'Terms'}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigate('/refund-policy')}
                  className="hover:text-[var(--brand-gold)] cursor-pointer"
                >
                  {lang === 'ar' ? 'الاسترجاع والإلغاء' : 'Refund Policy'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--brand-cream)]/65">
            <span>
              © {new Date().getFullYear()}{' '}
              {lang === 'ar'
                ? `${settings.brandNameAr} — جميع الحقوق محفوظة`
                : `${settings.brandNameEn} — All rights reserved`}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/35 text-[11px] font-semibold text-[var(--brand-gold)]">
              نموذج تجريبي من تصميم آدم
            </span>
            <span>
              {lang === 'ar'
                ? 'اطلب مباشرة أونلاين وأكد طلبك عبر واتساب'
                : 'Order online and confirm directly via WhatsApp'}
            </span>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Over Drawer */}
      <AnimatePresence>
        {isCartDrawerOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex justify-end bg-[#20201E]/60 backdrop-blur-xs no-print"
            onClick={() => setIsCartDrawerOpen(false)}
          >
            <m.aside
              initial={{ opacity: 0, x: lang === 'ar' ? '-100%' : '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: lang === 'ar' ? '-100%' : '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md bg-[var(--brand-cream)] text-[var(--brand-primary)] h-full flex flex-col shadow-2xl border-s border-[#20201E]/15"
              onClick={(e) => e.stopPropagation()}
              aria-label={lang === 'ar' ? 'سلة التسوق' : 'Shopping Cart'}
            >
            <div className="px-5 py-4 bg-[var(--brand-primary)] text-[var(--brand-cream)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[var(--brand-gold)]" />
                <h2 className="font-display text-base font-bold">
                  {lang === 'ar' ? 'سلة الطلبات' : 'Your Order Cart'} ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                aria-label={lang === 'ar' ? 'إغلاق السلة' : 'Close cart'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!openStatus.isOpen && (
              <div className="px-4 py-2.5 bg-[#A52D25] text-white text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? `المطعم مغلق حالياً (${openStatus.scheduleAr}). يمكن إتمام الطلب خلال ساعات العمل.`
                    : `Restaurant is currently closed (${openStatus.scheduleEn}).`}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#20201E]/5 flex items-center justify-center text-[#77736D]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display font-bold text-base text-[#20201E]">
                      {lang === 'ar' ? 'سلة الطلبات فارغة' : 'Your cart is empty'}
                    </p>
                    <p className="text-sm text-[#77736D]">
                      {lang === 'ar'
                        ? 'تصفح المنيو وأضف أصنافك المفضلة إلى السلة.'
                        : 'Browse our menu to add your favorite dishes.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/menu');
                    }}
                    className="px-5 py-2.5 bg-[var(--brand-accent)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {lang === 'ar' ? 'تصفح المنيو' : 'Browse Menu'}
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const unitPrice = calculateCartItemUnitTotal(item);
                  return (
                    <div
                      key={item.cartItemId}
                      className="bg-white rounded-xl p-3.5 border border-[#20201E]/10 space-y-2.5"
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#20201E]/5">
                          <ResilientImage
                            src={item.imageUrl}
                            alt={lang === 'ar' ? item.nameAr : item.nameEn}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-bold text-[#20201E] truncate">
                                {lang === 'ar' ? item.nameAr : item.nameEn}
                              </h3>
                              {item.selectedSize && (
                                <p className="text-xs text-[#77736D]">
                                  {lang === 'ar' ? item.selectedSize.nameAr : item.selectedSize.nameEn}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartItemId)}
                              className="text-[#77736D] hover:text-[#A52D25] p-1 cursor-pointer shrink-0"
                              aria-label={lang === 'ar' ? 'حذف الصنف' : 'Remove item'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {item.selectedExtras.length > 0 && (
                            <p className="text-[11px] text-emerald-700 font-medium">
                              + {item.selectedExtras.map((ex) => (lang === 'ar' ? ex.nameAr : ex.nameEn)).join('، ')}
                            </p>
                          )}

                          {item.removedIngredients && item.removedIngredients.length > 0 && (
                            <p className="text-[11px] text-[#A52D25] font-medium">
                              {item.removedIngredients
                                .map((r) =>
                                  formatRemovedIngredientLabel(lang === 'ar' ? r.nameAr : r.nameEn, lang),
                                )
                                .join('، ')}
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center border border-[#20201E]/15 rounded-lg bg-[#F6F0E5]/50">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                                className="p-1.5 hover:text-[#A52D25] cursor-pointer"
                                aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                                className="p-1.5 hover:text-[#A52D25] cursor-pointer"
                                aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="font-display text-sm font-bold text-[#20201E] tabular-nums">
                              {formatPrice(unitPrice * item.quantity, lang, settings)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Inline Editable Item Note */}
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateCartItemNotes(item.cartItemId, e.target.value)}
                        placeholder={
                          lang === 'ar' ? 'أضف ملاحظة لهذا الصنف...' : 'Add note for this item...'
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#F6F0E5]/60 border border-[#20201E]/10 rounded-lg text-[#20201E] placeholder:text-[#77736D] focus:outline-none focus:border-[var(--brand-gold)]"
                      />
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] bg-white border-t border-[#20201E]/10 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#77736D]">
                    {lang === 'ar' ? 'إجمالي الأصناف' : 'Items Subtotal'}
                  </span>
                  <span className="font-display text-lg font-bold text-[#20201E] tabular-nums">
                    {formatPrice(subtotal, lang, settings)}
                  </span>
                </div>
                <p className="text-[11px] text-[#77736D] leading-relaxed">
                  {lang === 'ar'
                    ? 'السعر لا يشمل التوصيل، سيتم تحديده حسب العنوان'
                    : 'Delivery fee is not included and will be confirmed by the restaurant based on your address.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    navigate('/cart');
                  }}
                  className="w-full py-3 px-4 bg-[var(--brand-accent)] hover:opacity-90 text-white font-display text-sm font-bold rounded-xl transition-opacity cursor-pointer"
                >
                  {lang === 'ar' ? 'إتمام الطلب والدفع' : 'Proceed to Checkout'}
                </button>
              </div>
            )}
            </m.aside>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
