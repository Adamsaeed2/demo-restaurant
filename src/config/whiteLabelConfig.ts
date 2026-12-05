import type { RestaurantSettings } from '../types/restaurant.ts';

/**
 * Single White-Label Restaurant Configuration Document.
 * Changing this document rebrands the static storefront: name, logo, palette,
 * working hours, WhatsApp number, social links, FAQ, and testimonials.
 */
export const DEFAULT_WHITE_LABEL_SETTINGS: RestaurantSettings = {
  brandNameAr: 'مطعم نموذجي',
  brandNameEn: 'Demo Restaurant',
  taglineAr: 'نكهات متنوعة وجودة في كل تفصيلة',
  taglineEn: 'Fresh Flavors Crafted for Every Table',
  logoUrl: '/icon.svg',
  currencyAr: 'ج.م',
  currencyEn: 'EGP',
  themeColors: {
    primary: '#20201E',
    accent: '#A52D25',
    gold: '#D5A451',
    cream: '#F6F0E5',
  },
  phone: '01157223211',
  whatsappNumber: '01157223211',
  whatsappVerified: true,
  announcementAr:
    'أهلاً بكم في مطعم نموذجي | تجربة قائمة تفاعلية وطلب مباشر عبر واتساب',
  announcementEn:
    'Welcome to Demo Restaurant | Interactive menu & direct WhatsApp ordering',
  workingHoursConfirmed: true,
  workingHoursAr: 'مواعيد العمل تضاف هنا',
  workingHoursEn: 'Working hours placeholder',
  openTime: '00:00',
  closeTime: '23:59',
  is24Hours: true,
  forceClosed: false,
  deliveryEnabled: true,
  deliveryNotesAr: 'يتم تحضير الطلب طازجاً فور تأكيده عبر واتساب، وتُحدد تكلفة التوصيل حسب العنوان.',
  deliveryNotesEn:
    'Prepared fresh upon WhatsApp confirmation; delivery fee is confirmed based on your address.',
  englishEnabled: true,
  socialLinks: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },
  content: {
    heroHeadlineAr: 'نكهات متنوعة... وتجربة طلب سريعة',
    heroHeadlineEn: 'Curated Flavors... Seamless Ordering',
    heroDescAr:
      'نموذج تجريبي لقائمة طعام تفاعلية تتيح للعملاء تصفح الأصناف واختيار الأحجام والإضافات وإرسال الطلب عبر واتساب.',
    heroDescEn:
      'An interactive restaurant menu showcase allowing guests to customize sizes and extras and send orders via WhatsApp.',
    aboutTitleAr: 'مطعم نموذجي... واجهة عصرية لطلب الطعام',
    aboutTitleEn: 'Demo Restaurant... A Modern Ordering Experience',
    aboutStoryAr:
      'يمثل مطعم نموذجي قالب عرض متكامل للمطاعم، يجمع بين تصفح القائمة بوضوح، وتخصيص الأحجام والإضافات، وإدارة العروض ولوحة تحكم فورية مع ربط مباشر بالطلبات عبر واتساب.',
    aboutStoryEn:
      'Demo Restaurant showcases a complete digital dining experience combining categorized menus, size and add-on customization, special offers, and streamlined WhatsApp order checkout.',
  },
  testimonials: [
    {
      id: 'test-1',
      nameAr: 'عميل تجريبي ١',
      nameEn: 'Sample Guest 1',
      areaAr: 'المنطقة الأولى',
      areaEn: 'District 1',
      rating: 5,
      commentAr:
        'تجربة استخدام سلسة جداً لاختيار الحجم والإضافات، وتفاصيل الطلب وصلت مرتبة عبر واتساب في ثوانٍ.',
      commentEn:
        'Very smooth experience picking sizes and extras, and the order summary opened neatly in WhatsApp.',
    },
    {
      id: 'test-2',
      nameAr: 'عميلة تجريبية ٢',
      nameEn: 'Sample Guest 2',
      areaAr: 'المنطقة الثانية',
      areaEn: 'District 2',
      rating: 5,
      commentAr:
        'تصميم القائمة واضح وسهل التصفح على الهاتف، وعملية إتمام الطلب لا تستغرق أكثر من دقيقة.',
      commentEn:
        'Clean and easy-to-browse mobile menu layout, and checkout takes less than a minute.',
    },
    {
      id: 'test-3',
      nameAr: 'عميل تجريبي ٣',
      nameEn: 'Sample Guest 3',
      areaAr: 'المنطقة الثالثة',
      areaEn: 'District 3',
      rating: 5,
      commentAr:
        'تبديل اللغة العربية والإنجليزية وتخصيص المكونات والإضافات يجعل تجربة الطلب مرنة ومريحة.',
      commentEn:
        'Arabic/English switching along with ingredient and extra customization makes ordering effortless.',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      questionAr: 'ما هي مناطق التوصيل المتاحة وكيف يتم تحديد رسوم التوصيل؟',
      questionEn: 'Which areas do you deliver to and how is the delivery fee calculated?',
      answerAr:
        'تغطي خدمة التوصيل المناطق المحددة في إعدادات المطعم، ويتم تأكيد رسوم التوصيل مباشرة عبر واتساب حسب العنوان.',
      answerEn:
        'Delivery covers the configured service areas, with exact delivery fees confirmed via WhatsApp based on your address.',
    },
    {
      id: 'faq-2',
      questionAr: 'كيف يتم تأكيد طلبي بعد الضغط على إتمام الطلب؟',
      questionEn: 'How is my order confirmed after checkout?',
      answerAr:
        'فور إرسال الطلب يتم تسجيله برقم مرجعي ويفتح لك رابط واتساب محملاً بكافة تفاصيل طلبك لتأكيده مباشرة.',
      answerEn:
        'Once submitted, your order receives a reference number and opens a pre-filled WhatsApp message with full details.',
    },
    {
      id: 'faq-3',
      questionAr: 'ما هي طرق الدفع المتوفرة في مطعم نموذجي؟',
      questionEn: 'What payment methods are accepted?',
      answerAr:
        'الدفع كاش عند الاستلام.',
      answerEn: 'Cash on delivery or pickup.',
    },
    {
      id: 'faq-4',
      questionAr: 'هل يمكن تعديل الأحجام أو إضافة إضافات خاصة للأصناف؟',
      questionEn: 'Can I customize sizes or add extras to menu items?',
      answerAr:
        'نعم، يمكنك اختيار الحجم المناسب، إضافة الإضافات الاختيارية، إزالة أي مكونات غير مرغوبة، أو كتابة ملاحظات خاصة قبل الإضافة للسلة.',
      answerEn:
        'Yes, open any item to choose sizes, select paid extras, remove ingredients, or add special kitchen notes.',
    },
  ],
};
