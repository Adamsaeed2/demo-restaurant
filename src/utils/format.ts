import type {
  Branch,
  CartItem,
  Language,
  OrderFulfillmentType,
  PaymentMethod,
  RestaurantSettings,
} from '../types/restaurant.ts';

export function formatPrice(
  amount: number,
  lang: Language,
  settings?: Pick<RestaurantSettings, 'currencyAr' | 'currencyEn'>,
): string {
  const formatted = Number.isInteger(amount) ? amount.toString() : amount.toFixed(2);
  const currency =
    lang === 'ar' ? settings?.currencyAr || 'ج.م' : settings?.currencyEn || 'EGP';
  return `${formatted} ${currency}`;
}

export function safeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return null;
}

const ARABIC_INDIC_DIGIT_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

export function toAsciiDigits(input: string): string {
  return input.replace(/[٠-٩]/g, (ch) => ARABIC_INDIC_DIGIT_MAP[ch] ?? ch);
}

/**
 * Normalizes Egyptian mobile numbers to `01XXXXXXXXX`.
 * Accepts `01157223211`, `1157223211`, `+201157223211`, `201157223211`,
 * Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩), and ignores spaces and dashes.
 * Valid prefixes: 010, 011, 012, 015.
 */
export function normalizeEgyptianPhone(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const ascii = toAsciiDigits(raw);
  const cleaned = ascii.replace(/[\s\-‐‑‒–—]+/g, '');
  if (!cleaned) return null;

  let local = cleaned;
  if (local.startsWith('+20')) {
    local = local.slice(3);
  } else if (local.startsWith('20')) {
    local = local.slice(2);
  }

  if (/^1[0125][0-9]{8}$/.test(local)) {
    local = `0${local}`;
  }

  if (/^01[0125][0-9]{8}$/.test(local)) {
    return local;
  }

  return null;
}

const DELIVERY_ADDRESS_PATTERN = /^[a-zA-Z0-9\u0600-\u06FF\s،,\-/.]+$/;

export function isValidDeliveryAddress(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 350) return false;
  return DELIVERY_ADDRESS_PATTERN.test(trimmed);
}

export function calculateCartItemUnitTotal(item: CartItem): number {
  const base = item.selectedSize ? item.selectedSize.price : item.basePrice;
  const extras = item.selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  return base + extras;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateCartItemUnitTotal(item) * item.quantity, 0);
}

function parseTimeMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function isRestaurantOpenNow(
  settings: RestaurantSettings,
  branch?: Branch,
): {
  isOpen: boolean;
  labelAr: string;
  labelEn: string;
  scheduleAr: string;
  scheduleEn: string;
} {
  const forceClosed = branch?.forceClosed ?? settings.forceClosed;
  const is24Hours = branch?.is24Hours ?? settings.is24Hours;
  const openTime = branch?.openTime || settings.openTime || '00:00';
  const closeTime = branch?.closeTime || settings.closeTime || '23:59';
  const scheduleAr = branch?.hoursAr || settings.workingHoursAr;
  const scheduleEn = branch?.hoursEn || settings.workingHoursEn;

  if (forceClosed) {
    return {
      isOpen: false,
      labelAr: 'مغلق مؤقتاً',
      labelEn: 'Temporarily Closed',
      scheduleAr,
      scheduleEn,
    };
  }

  if (is24Hours) {
    return {
      isOpen: true,
      labelAr: 'مفتوح الآن · 24 ساعة',
      labelEn: 'Open Now · 24 Hours',
      scheduleAr,
      scheduleEn,
    };
  }

  let currentMinutes = 12 * 60;
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    currentMinutes = (hh % 24) * 60 + mm;
  } catch {
    const now = new Date();
    currentMinutes = now.getHours() * 60 + now.getMinutes();
  }

  const openMin = parseTimeMinutes(openTime);
  const closeMin = parseTimeMinutes(closeTime);
  let isOpen = false;
  if (openMin === closeMin) {
    isOpen = true;
  } else if (closeMin > openMin) {
    isOpen = currentMinutes >= openMin && currentMinutes < closeMin;
  } else {
    isOpen = currentMinutes >= openMin || currentMinutes < closeMin;
  }

  return {
    isOpen,
    labelAr: isOpen ? 'مفتوح الآن' : 'مغلق الآن',
    labelEn: isOpen ? 'Open Now' : 'Closed Now',
    scheduleAr,
    scheduleEn,
  };
}

export function getPaymentMethodLabel(_method: PaymentMethod, lang: Language): string {
  return lang === 'ar' ? 'الدفع كاش عند الاستلام' : 'Cash on Delivery / Pickup';
}

export function getFulfillmentLabel(type: OrderFulfillmentType, lang: Language): string {
  const map: Record<OrderFulfillmentType, { ar: string; en: string }> = {
    delivery: { ar: 'توصيل للمنزل', en: 'Delivery' },
    pickup: { ar: 'استلام مباشر', en: 'Pickup' },
  };
  return map[type][lang];
}

const BREAD_SIZE_RANK: Record<string, number> = {
  'صغير': 1,
  'عادي': 2,
  'سنجل': 3,
  'فردي': 4,
  'وسط': 5,
  'كبير': 6,
  'دبل': 7,
  'جامبو': 8,
  'عائلي': 9,
};

export function sortProductSizes<T extends { nameAr: string; price: number }>(sizes: T[]): T[] {
  return [...sizes].sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    const rankA = BREAD_SIZE_RANK[a.nameAr.trim()] ?? 99;
    const rankB = BREAD_SIZE_RANK[b.nameAr.trim()] ?? 99;
    return rankA - rankB;
  });
}

export function formatRemovedIngredientLabel(name: string, lang: Language): string {
  const trimmed = name.trim();
  if (lang === 'ar') {
    return trimmed.startsWith('بدون ') ? trimmed : `بدون ${trimmed}`;
  }
  return /^no\s+/i.test(trimmed) ? trimmed : `No ${trimmed}`;
}

export function buildArabicWhatsAppOrderMessage(params: {
  brandNameAr?: string;
  currencyAr?: string;
  orderNumber?: string;
  customerName: string;
  customerPhone: string;
  branchNameAr: string;
  fulfillmentType: OrderFulfillmentType;
  deliveryAddress: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
}): string {
  const currency = params.currencyAr || 'ج.م';
  const lines: string[] = [];
  lines.push(`السلام عليكم، طلب جديد من *${params.brandNameAr || 'مطعم نموذجي'}*`);
  if (params.orderNumber) {
    lines.push(`رقم الطلب: *${params.orderNumber}*`);
  }
  lines.push(`الاسم: ${params.customerName}`);
  lines.push(`الهاتف: ${params.customerPhone}`);
  lines.push(`نوع الطلب: ${getFulfillmentLabel(params.fulfillmentType, 'ar')}`);
  if (params.fulfillmentType === 'delivery' && params.deliveryAddress) {
    lines.push(`العنوان: ${params.deliveryAddress}`);
  }
  lines.push('طريقة الدفع: الدفع كاش عند الاستلام');
  lines.push('');
  lines.push('*تفاصيل الأصناف:*');
  params.items.forEach((item, idx) => {
    const unit = calculateCartItemUnitTotal(item);
    const sizeText = item.selectedSize ? ` (${item.selectedSize.nameAr})` : '';
    lines.push(`${idx + 1}. ${item.nameAr}${sizeText} × ${item.quantity} = ${unit * item.quantity} ${currency}`);
    if (item.selectedExtras.length > 0) {
      lines.push(
        `   + إضافات: ${item.selectedExtras
          .map((e) => (e.price > 0 ? `${e.nameAr} (${e.price} ${currency})` : e.nameAr))
          .join('، ')}`,
      );
    }
    if (item.removedIngredients && item.removedIngredients.length > 0) {
      lines.push(
        `   - ${item.removedIngredients
          .map((r) => formatRemovedIngredientLabel(r.nameAr, 'ar'))
          .join('، ')}`,
      );
    }
    if (item.notes) {
      lines.push(`   ملاحظة: ${item.notes}`);
    }
  });
  lines.push('');
  lines.push(`*إجمالي الأصناف: ${params.subtotal} ${currency}*`);
  lines.push('سعر التوصيل يحدده المطعم حسب العنوان');
  if (params.notes) {
    lines.push(`ملاحظات: ${params.notes}`);
  }
  return lines.join('\n');
}

export const PORTFOLIO_WHATSAPP_INQUIRY_MESSAGE =
  'أهلاً آدم، شاهدت الموقع التجريبي وأريد الاستفسار عن سعر موقع لنشاطي';

export const DEMO_ORDER_WHATSAPP_MESSAGE =
  'أهلاً آدم، جربت الموقع التجريبي وأريد الاستفسار عن سعر موقع لنشاطي';

export function buildWhatsAppLink(settings: RestaurantSettings, message: string): string | null {
  const num = settings.whatsappNumber || settings.phone;
  if (!num) return null;
  const digits = num.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const normalized = digits.startsWith('01') && digits.length === 11 ? `2${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildPortfolioWhatsAppInquiryLink(): string {
  return `https://wa.me/201157223211?text=${encodeURIComponent(PORTFOLIO_WHATSAPP_INQUIRY_MESSAGE)}`;
}

export function buildDemoOrderWhatsAppLink(): string {
  return `https://wa.me/201157223211?text=${encodeURIComponent(DEMO_ORDER_WHATSAPP_MESSAGE)}`;
}
