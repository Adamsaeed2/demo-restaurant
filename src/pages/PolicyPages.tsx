import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export type PolicyKind = 'privacy' | 'terms' | 'refund';

export function PolicyPage({ kind }: { kind: PolicyKind }) {
  const { store, lang, navigate } = useStore();
  const { settings } = store;
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const brand = lang === 'ar' ? settings.brandNameAr : settings.brandNameEn;

  const content: Record<
    PolicyKind,
    { titleAr: string; titleEn: string; sections: Array<{ hAr: string; hEn: string; pAr: string; pEn: string }> }
  > = {
    privacy: {
      titleAr: 'سياسة الخصوصية وحماية البيانات',
      titleEn: 'Privacy Policy',
      sections: [
        {
          hAr: 'البيانات التي نقوم بجمعها',
          hEn: 'Information We Collect',
          pAr: `عند إتمام الطلب في ${brand}، نجمع فقط الاسم، رقم الهاتف، وعنوان التوصيل لتوصيل طلبك والتواصل معك عبر واتساب لتأكيده.`,
          pEn: `When ordering from ${brand}, we collect your name, phone number, and delivery address solely to fulfill and confirm your order.`,
        },
        {
          hAr: 'سرية وأمان معلوماتك',
          hEn: 'Data Security & Confidentiality',
          pAr: 'هذا موقع تجريبي ثابت ولا يتم حفظ بيانات العملاء في أي قاعدة بيانات أو خادم خلفي، كما لا نشارك بياناتك مع أي أطراف تسويقية خارجية.',
          pEn: 'This is a static demo website that does not store customer details in any backend database, and we never share your information with third parties.',
        },
        {
          hAr: 'التخزين المحلي وإحصائيات الاستخدام',
          hEn: 'Local Storage',
          pAr: 'نستخدم التخزين المحلي للمتصفح لحفظ سلة التسوق ولغة العرض مؤقتاً فقط دون تخزين أي أسماء أو أرقام هواتف أو عناوين أو طلبات أو استخدام أي أدوات تتبع.',
          pEn: 'Browser local storage is used solely to keep your shopping cart and language preference without storing personal details or running analytics tracking.',
        },
      ],
    },
    terms: {
      titleAr: 'الشروط والأحكام',
      titleEn: 'Terms & Conditions',
      sections: [
        {
          hAr: 'استقبال وتأكيد الطلبات',
          hEn: 'Order Acceptance & Fulfillment',
          pAr: `تخضع جميع الطلبات المقدمة عبر موقع ${brand} لتوفر الأصناف وساعات العمل المعلنة. يتم تأكيد الطلب النهائي عبر رسالة واتساب المباشرة مع فريق خدمة العملاء.`,
          pEn: `All online orders at ${brand} are subject to item availability and operating hours. Final confirmation takes place directly via WhatsApp with our team.`,
        },
        {
          hAr: 'التوصيل والاستلام ورسوم التوصيل',
          hEn: 'Delivery, Pickup & Delivery Fee',
          pAr: 'الموقع يعرض إجمالي الأصناف فقط، ويتم تحديد رسوم التوصيل مباشرة من قبل المطعم حسب العنوان عبر واتساب، كما يتوفر الاستلام المباشر بدون رسوم توصيل.',
          pEn: 'The cart shows items subtotal only; the exact delivery fee is confirmed by the restaurant based on your address via WhatsApp. Direct pickup has no delivery fee.',
        },
        {
          hAr: 'طريقة الدفع المعتمدة',
          hEn: 'Accepted Payment Method',
          pAr: 'الدفع متاح كاش فقط عند الاستلام.',
          pEn: 'Payment is cash only upon delivery or pickup.',
        },
      ],
    },
    refund: {
      titleAr: 'سياسة الإلغاء والاسترجاع',
      titleEn: 'Cancellation & Refund Policy',
      sections: [
        {
          hAr: 'إلغاء أو تعديل الطلب',
          hEn: 'Cancelling or Modifying an Order',
          pAr: `يمكنك طلب تعديل أو إلغاء الطلب فور تقديمه وقبل بدء التحضير في المطبخ عبر واتساب.`,
          pEn: `Orders can be modified or cancelled immediately before kitchen preparation starts by messaging us on WhatsApp.`,
        },
        {
          hAr: 'ضمان الجودة والاستبدال',
          hEn: 'Quality Guarantee & Replacement',
          pAr: 'في حال وجود أي خطأ في الطلب أو عدم مطابقة المواصفات، يلتزم المطعم فوراً باستبدال الصنف أو رد قيمته بما يرضي عميلنا الكريم.',
          pEn: 'If any item is missing or incorrect, our team commits to immediate replacement or full resolution.',
        },
      ],
    },
  };

  const doc = content[kind];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#77736D] hover:text-[#20201E] cursor-pointer"
      >
        <BackIcon className="w-4 h-4" />
        <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
      </button>

      <div className="bg-white rounded-2xl p-6 sm:p-10 border border-[#20201E]/10 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[#20201E]/10">
          <div className="w-11 h-11 rounded-xl bg-[#20201E] text-[#D5A451] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#A52D25]">{brand}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
              {lang === 'ar' ? doc.titleAr : doc.titleEn}
            </h1>
          </div>
        </div>

        <div className="space-y-5">
          {doc.sections.map((sec, idx) => (
            <section key={idx} className="space-y-1.5">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#20201E]">
                {lang === 'ar' ? sec.hAr : sec.hEn}
              </h2>
              <p className="text-sm text-[#77736D] leading-relaxed">
                {lang === 'ar' ? sec.pAr : sec.pEn}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
