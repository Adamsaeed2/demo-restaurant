import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type { OrderFulfillmentType, ProductExtra } from '../types/restaurant.ts';
import {
  buildDemoOrderWhatsAppLink,
  calculateCartItemUnitTotal,
  calculateCartSubtotal,
  formatPrice,
  formatRemovedIngredientLabel,
  isRestaurantOpenNow,
  isValidDeliveryAddress,
  normalizeEgyptianPhone,
} from '../utils/format.ts';

export function CartCheckoutPage() {
  const {
    store,
    lang,
    navigate,
    cart,
    removeFromCart,
    updateCartQuantity,
    updateCartItemExtras,
    updateCartItemNotes,
    clearCart,
  } = useStore();

  const { branches, products, settings } = store;

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || 'branch-main');
  const [fulfillmentType, setFulfillmentType] = useState<OrderFulfillmentType>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<'name' | 'phone' | 'address' | 'other' | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [demoOrderCompleted, setDemoOrderCompleted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');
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

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === branchId) ?? branches[0],
    [branches, branchId],
  );

  const openStatus = isRestaurantOpenNow(settings, selectedBranch);
  const subtotal = calculateCartSubtotal(cart);

  const toggleCartExtra = (
    cartItemId: string,
    currentExtras: ProductExtra[],
    extra: ProductExtra,
  ) => {
    const exists = currentExtras.some((e) => e.id === extra.id);
    const next = exists
      ? currentExtras.filter((e) => e.id !== extra.id)
      : [...currentExtras, extra];
    updateCartItemExtras(cartItemId, next);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setErrorField(null);
    setPhoneError(null);
    setAddressError(null);

    if (!isOnline) {
      setFormError(
        lang === 'ar'
          ? 'لا يوجد اتصال بالإنترنت حالياً. يرجى التحقق من الشبكة والمحاولة مرة أخرى.'
          : 'You are offline. Please check your connection and try again.',
      );
      setErrorField('other');
      return;
    }

    if (websiteTrap.trim().length > 0) {
      return;
    }

    if (cart.length === 0) {
      setFormError(lang === 'ar' ? 'سلة الطلبات فارغة.' : 'Your cart is empty.');
      setErrorField('other');
      return;
    }
    if (cart.length > 15) {
      setFormError(
        lang === 'ar'
          ? 'الحد الأقصى للطلب الواحد هو 15 صنفاً مختلفاً.'
          : 'Maximum 15 distinct items per order.',
      );
      setErrorField('other');
      return;
    }

    const trimmedName = customerName.trim();
    const normalizedPhone = normalizeEgyptianPhone(customerPhone);

    if (trimmedName.length < 2) {
      setFormError(lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      setErrorField('name');
      return;
    }
    if (!normalizedPhone) {
      const msg =
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف مصري صحيح (010 أو 011 أو 012 أو 015).'
          : 'Please enter a valid Egyptian mobile number (010, 011, 012, or 015).';
      setPhoneError(msg);
      setFormError(msg);
      setErrorField('phone');
      return;
    }
    if (normalizedPhone !== customerPhone) {
      setCustomerPhone(normalizedPhone);
    }
    if (fulfillmentType === 'delivery' && !isValidDeliveryAddress(deliveryAddress)) {
      const msg =
        lang === 'ar'
          ? 'يرجى إدخال عنوان التوصيل (5 أحرف على الأقل).'
          : 'Please enter a valid delivery address (at least 5 characters).';
      setAddressError(msg);
      setFormError(msg);
      setErrorField('address');
      return;
    }

    const latestBranch = branches.find((b) => b.id === branchId) ?? branches[0];
    const latestOpen = isRestaurantOpenNow(settings, latestBranch);

    if (!latestOpen.isOpen) {
      setFormError(
        lang === 'ar'
          ? `عذراً، المطعم مغلق حالياً (${latestOpen.scheduleAr}). لا يمكن استقبال طلبات جديدة الآن.`
          : `Sorry, the restaurant is currently closed (${latestOpen.scheduleEn}).`,
      );
      return;
    }

    if (fulfillmentType === 'delivery' && !settings.deliveryEnabled) {
      setFormError(
        lang === 'ar'
          ? 'خدمة التوصيل متوقفة مؤقتاً، يمكنك اختيار الاستلام المباشر.'
          : 'Delivery is temporarily paused; you may select Pickup.',
      );
      return;
    }

    const unavailableItem = cart.find((item) => {
      const prod = store.products.find((p) => p.id === item.productId);
      const offer = store.offers.find((o) => o.id === item.productId);
      if (offer) return !offer.active;
      if (prod) return !prod.available;
      return true;
    });
    if (unavailableItem) {
      setFormError(
        lang === 'ar'
          ? `الصنف "${unavailableItem.nameAr}" غير متاح حالياً. يرجى إزالته من السلة للمتابعة.`
          : `"${unavailableItem.nameEn}" is currently unavailable. Please remove it from your cart.`,
      );
      return;
    }

    setSubmitting(true);

    const demoWaHref = buildDemoOrderWhatsAppLink();
    const anchor = document.createElement('a');
    anchor.href = demoWaHref;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    clearCart();
    setDemoOrderCompleted(true);
    setSubmitting(false);
  };

  if (demoOrderCompleted) {
    const demoWaHref = buildDemoOrderWhatsAppLink();

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#20201E]/10 shadow-sm space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#20201E] leading-relaxed">
                هذا موقع تجريبي، ولم يتم إرسال أي طلب. تواصل معي لعمل موقع لنشاطك
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={demoWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[220px] min-h-[50px] px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-display text-sm sm:text-base font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{lang === 'ar' ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}</span>
            </a>

            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="min-h-[50px] px-5 py-3 border border-[#20201E]/20 text-xs sm:text-sm font-bold rounded-xl hover:border-[#D5A451] cursor-pointer"
            >
              {lang === 'ar' ? 'العودة للمنيو' : 'Back to Menu'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#A52D25]">
            {lang === 'ar' ? 'مراجعة الطلب وإرساله عبر واتساب' : 'Order Review & WhatsApp Checkout'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'سلة التسوق وإتمام الطلب' : 'Shopping Cart & Checkout'}
          </h1>
        </div>
        <span
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border ${
            openStatus.isOpen
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-[#A52D25] border-rose-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{lang === 'ar' ? openStatus.labelAr : openStatus.labelEn}</span>
        </span>
      </div>

      {!openStatus.isOpen && (
        <div className="p-4 rounded-2xl bg-[#A52D25] text-white flex items-start gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-display font-bold">
              {lang === 'ar' ? 'المطعم مغلق حالياً لاستقبال الطلبات' : 'Restaurant Currently Closed'}
            </p>
            <p className="text-xs opacity-90 mt-0.5">
              {lang === 'ar'
                ? `ساعات العمل: ${openStatus.scheduleAr}. يمكنك تجهيز السلة الآن وإرسال الطلب عند فتح المطعم.`
                : `Working hours: ${openStatus.scheduleEn}.`}
            </p>
          </div>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#20201E]/10 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F6F0E5] flex items-center justify-center mx-auto text-[#77736D]">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'سلة الطلبات فارغة حالياً' : 'Your Cart is Currently Empty'}
            </h2>
            <p className="text-sm text-[#77736D] max-w-md mx-auto">
              {lang === 'ar'
                ? 'أضف أصنافاً من المنيو أو العروض لتتمكن من حساب الإجمالي وإرسال طلبك.'
                : 'Add dishes from the menu or offers to calculate your total and place your order.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-6 py-3 bg-[#A52D25] hover:bg-[#8E251E] text-white font-display text-sm font-bold rounded-xl transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'استعراض المنيو' : 'Browse Menu'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => {
              const sourceProduct = products.find((p) => p.id === item.productId);
              const unitTotal = calculateCartItemUnitTotal(item);

              return (
                <div
                  key={item.cartItemId}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#20201E]/10 space-y-3.5"
                >
                  <div className="flex gap-3 sm:gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-[#20201E]/5">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={lang === 'ar' ? item.nameAr : item.nameEn}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm sm:text-lg font-bold text-[#20201E]">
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
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#77736D] hover:text-[#A52D25] transition-colors cursor-pointer"
                          aria-label={lang === 'ar' ? 'حذف من السلة' : 'Remove item'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {item.removedIngredients && item.removedIngredients.length > 0 && (
                        <p className="text-xs font-semibold text-[#A52D25]">
                          {item.removedIngredients
                            .map((r) =>
                              formatRemovedIngredientLabel(lang === 'ar' ? r.nameAr : r.nameEn, lang),
                            )
                            .join('، ')}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div className="inline-flex items-center border border-[#20201E]/15 rounded-xl bg-[#F6F0E5]/50">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center hover:text-[#A52D25] cursor-pointer"
                            aria-label={lang === 'ar' ? 'إنقاص الكمية' : 'Decrease quantity'}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-bold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center hover:text-[#A52D25] cursor-pointer"
                            aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-base sm:text-lg font-bold text-[#20201E] tabular-nums">
                          {formatPrice(unitTotal * item.quantity, lang, settings)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Inline Item Note Editor */}
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => updateCartItemNotes(item.cartItemId, e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'أضف أو عدّل ملاحظات هذا الصنف...'
                        : 'Add or edit notes for this item...'
                    }
                    className="w-full px-3 py-2 bg-[#F6F0E5]/50 border border-[#20201E]/10 rounded-xl text-xs text-[#20201E] focus:outline-none focus:border-[#D5A451]"
                  />

                  {/* Inline Extras Editing */}
                  {sourceProduct && sourceProduct.extras.length > 0 && (
                    <div className="pt-2 border-t border-[#20201E]/8 space-y-2">
                      <span className="block text-xs font-bold text-[#77736D]">
                        {lang === 'ar' ? 'تعديل الإضافات:' : 'Edit Add-ons:'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {sourceProduct.extras.map((extra) => {
                          const active = item.selectedExtras.some((e) => e.id === extra.id);
                          return (
                            <button
                              key={extra.id}
                              type="button"
                              onClick={() =>
                                toggleCartExtra(item.cartItemId, item.selectedExtras, extra)
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#20201E] text-[#D5A451] border-[#20201E]'
                                  : 'bg-[#F6F0E5]/50 text-[#20201E] border-[#20201E]/15 hover:border-[#D5A451]'
                              }`}
                            >
                              {lang === 'ar' ? extra.nameAr : extra.nameEn} (
                              <span className="tabular-nums">
                                {extra.price > 0 ? `+${formatPrice(extra.price, lang, settings)}` : formatPrice(0, lang, settings)}
                              </span>
                              )
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Checkout Form & Summary */}
          <form
            onSubmit={handleSubmitOrder}
            className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-7 border border-[#20201E]/10 space-y-5"
          >
            <h2 className="font-display text-xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'بيانات العميل وإتمام الطلب' : 'Customer & Checkout Details'}
            </h2>

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
              className="hidden"
            />

            {!isOnline && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-900 font-semibold">
                {lang === 'ar'
                  ? 'أنت غير متصل بالإنترنت حالياً. يرجى استعادة الاتصال لإتمام الطلب.'
                  : 'You are currently offline. Restore your internet connection to submit.'}
              </div>
            )}

            {formError && (
              <div className="p-3.5 rounded-xl bg-[#A52D25]/10 border border-[#A52D25]/30 text-xs sm:text-sm text-[#A52D25] font-semibold">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="cust-name" className="block text-xs font-bold text-[#20201E]">
                    {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomerName(val);
                      if (errorField === 'name' && val.trim().length >= 2) {
                        setFormError(null);
                        setErrorField(null);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cust-phone" className="block text-xs font-bold text-[#20201E]">
                    {lang === 'ar' ? 'رقم الهاتف (مصري) *' : 'Mobile Number *'}
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    dir="ltr"
                    placeholder={lang === 'ar' ? '01012345678' : '01XXXXXXXXX'}
                    value={customerPhone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomerPhone(val);
                      if (normalizeEgyptianPhone(val) !== null) {
                        setPhoneError(null);
                        if (errorField === 'phone') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!customerPhone.trim()) {
                        setPhoneError(null);
                        return;
                      }
                      const normalized = normalizeEgyptianPhone(customerPhone);
                      if (normalized) {
                        setCustomerPhone(normalized);
                        setPhoneError(null);
                        if (errorField === 'phone') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      } else {
                        setPhoneError(
                          lang === 'ar'
                            ? 'يرجى إدخال رقم هاتف مصري صحيح (010 أو 011 أو 012 أو 015).'
                            : 'Please enter a valid Egyptian mobile number (010, 011, 012, or 015).',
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

              {/* Order Fulfillment Type (Delivery or Pickup Only) */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#20201E]">
                  {lang === 'ar' ? 'نوع الطلب *' : 'Order Type *'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'delivery', ar: 'توصيل للمنزل', en: 'Delivery', icon: Truck },
                      { id: 'pickup', ar: 'استلام مباشر', en: 'Pickup', icon: MapPin },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = fulfillmentType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setFulfillmentType(opt.id);
                          if (opt.id === 'pickup') {
                            setAddressError(null);
                            if (errorField === 'address') {
                              setFormError(null);
                              setErrorField(null);
                            }
                          }
                        }}
                        className={`min-h-[46px] py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                          active
                            ? 'bg-[#20201E] text-[#D5A451] border-[#20201E]'
                            : 'bg-[#F6F0E5]/50 text-[#20201E] border-[#20201E]/15'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{lang === 'ar' ? opt.ar : opt.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {branches.length > 1 && (
                <div className="space-y-1.5">
                  <label htmlFor="branch-select" className="block text-xs font-bold text-[#20201E]">
                    {lang === 'ar' ? 'الفرع *' : 'Branch *'}
                  </label>
                  <select
                    id="branch-select"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {lang === 'ar' ? b.nameAr : b.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Delivery Address */}
              {fulfillmentType === 'delivery' && (
                <div className="space-y-1.5">
                  <label htmlFor="delivery-addr" className="block text-xs font-bold text-[#20201E]">
                    {lang === 'ar' ? 'عنوان التوصيل بالتفصيل *' : 'Delivery Address *'}
                  </label>
                  <textarea
                    id="delivery-addr"
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDeliveryAddress(val);
                      if (isValidDeliveryAddress(val)) {
                        setAddressError(null);
                        if (errorField === 'address') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!deliveryAddress.trim()) {
                        setAddressError(null);
                        return;
                      }
                      if (isValidDeliveryAddress(deliveryAddress)) {
                        setAddressError(null);
                        if (errorField === 'address') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      } else {
                        setAddressError(
                          lang === 'ar'
                            ? 'يرجى إدخال عنوان التوصيل (5 أحرف على الأقل).'
                            : 'Please enter a valid delivery address (at least 5 characters).',
                        );
                      }
                    }}
                    aria-invalid={Boolean(addressError)}
                    placeholder={
                      lang === 'ar'
                        ? 'المنطقة، الشارع، رقم العقار، الدور، الشقة، علامة مميزة...'
                        : 'Area, street, building number, floor, apartment, landmark...'
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
                  />
                  {addressError && (
                    <p role="alert" className="text-xs font-semibold text-[#A52D25]">
                      {addressError}
                    </p>
                  )}
                </div>
              )}

              {/* Cash Only Notice */}
              <div className="p-3.5 rounded-xl bg-[#F6F0E5] border border-[#D5A451]/40 flex items-center gap-3 text-xs">
                <Banknote className="w-5 h-5 text-[#A52D25] shrink-0" />
                <div>
                  <p className="font-bold text-[#20201E]">
                    {lang === 'ar' ? 'الدفع كاش عند الاستلام' : 'Cash on Delivery / Pickup'}
                  </p>
                  <p className="text-[#77736D] mt-0.5">
                    {lang === 'ar'
                      ? 'الدفع نقداً عند استلام الطلب.'
                      : 'Pay in cash when receiving your order.'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="order-notes" className="block text-xs font-bold text-[#20201E]">
                  {lang === 'ar' ? 'ملاحظات الطلب (اختياري)' : 'Order Notes (Optional)'}
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm focus:outline-none focus:border-[#D5A451]"
                />
              </div>
            </div>

            {/* Order Summary Totals (Items Subtotal Only) */}
            <div className="pt-4 border-t border-[#20201E]/10 space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="font-display font-bold text-[#20201E]">
                  {lang === 'ar' ? 'إجمالي الأصناف' : 'Items Subtotal'}
                </span>
                <span className="font-display text-xl font-bold text-[#A52D25] tabular-nums">
                  {formatPrice(subtotal, lang, settings)}
                </span>
              </div>
              <p className="text-xs text-[#77736D] leading-relaxed">
                {lang === 'ar'
                  ? 'السعر لا يشمل التوصيل، سيتم تحديده حسب العنوان'
                  : 'Delivery fee is not included and will be confirmed by the restaurant based on your address.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !openStatus.isOpen || !isOnline || cart.length === 0}
              className="w-full py-3.5 px-5 bg-[#A52D25] hover:bg-[#8E251E] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display text-sm sm:text-base font-bold rounded-xl transition-colors cursor-pointer"
            >
              {!isOnline
                ? lang === 'ar'
                  ? 'لا يوجد اتصال بالإنترنت'
                  : 'Offline'
                : !openStatus.isOpen
                  ? lang === 'ar'
                    ? 'المطعم مغلق حالياً'
                    : 'Restaurant Closed'
                  : submitting
                    ? lang === 'ar'
                      ? 'جارٍ تجهيز الطلب...'
                      : 'Preparing Order...'
                    : lang === 'ar'
                      ? 'إتمام الطلب'
                      : 'Place Order'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
