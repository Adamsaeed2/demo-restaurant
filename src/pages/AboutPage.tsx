import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { RESTAURANT_IMAGES } from '../data/initialStore.ts';

export function AboutPage() {
  const { store, lang, navigate } = useStore();
  const { settings } = store;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const brandPalette = [
    { nameAr: 'اللون الأساسي', nameEn: 'Primary Charcoal', hex: settings.themeColors.primary },
    { nameAr: 'اللون الترويجي', nameEn: 'Accent Brick', hex: settings.themeColors.accent },
    { nameAr: 'الذهبي الدافئ', nameEn: 'Warm Gold', hex: settings.themeColors.gold },
    { nameAr: 'الخلفية الكريمية', nameEn: 'Warm Cream', hex: settings.themeColors.cream },
  ];

  return (
    <div className="space-y-16 pb-8">
      {/* Intro Hero */}
      <section className="bg-[#20201E] text-[#F6F0E5] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#D5A451]">
              {lang === 'ar' ? `عن مطعم ${settings.brandNameAr}` : `About ${settings.brandNameEn}`}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
              {lang === 'ar' ? settings.content.aboutTitleAr : settings.content.aboutTitleEn}
            </h1>
            <p className="text-base text-[#F6F0E5]/85 leading-relaxed">
              {lang === 'ar' ? settings.content.aboutStoryAr : settings.content.aboutStoryEn}
            </p>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="px-6 py-3 bg-[#D5A451] hover:bg-[#C49442] text-[#20201E] font-display text-sm font-bold rounded-xl inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{lang === 'ar' ? 'استعراض قائمة الطعام' : 'Explore Our Menu'}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-[#D5A451]/30">
            <ResilientImage
              src={RESTAURANT_IMAGES.interior}
              alt={lang === 'ar' ? `قاعة ${settings.brandNameAr}` : `${settings.brandNameEn} Dining Room`}
              width={1280}
              height={714}
              priority
              className="w-full h-full object-cover object-left"
            />
          </div>
        </div>
      </section>

      {/* Restaurant Story & Menu Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-8 border border-[#20201E]/10 space-y-3">
          <p className="text-xs font-semibold text-[#A52D25]">
            {lang === 'ar' ? 'رؤيتنا في الضيافة' : 'Our Hospitality'}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#20201E]">
            {lang === 'ar' ? `قصة ${settings.brandNameAr}` : `The ${settings.brandNameEn} Story`}
          </h2>
          <p className="text-sm sm:text-base text-[#77736D] leading-relaxed">
            {lang === 'ar' ? settings.content.aboutStoryAr : settings.content.aboutStoryEn}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-[#20201E]/10 space-y-3">
          <p className="text-xs font-semibold text-[#A52D25]">
            {lang === 'ar' ? 'تجربة القائمة والطلب' : 'Menu & Ordering'}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'تنوع الأطباق والاختيارات' : 'Diverse Menu & Options'}
          </h2>
          <p className="text-sm sm:text-base text-[#77736D] leading-relaxed">
            {lang === 'ar'
              ? 'تضم القائمة التجريبية مجموعة متنوعة من الأطباق الرئيسية والسندوتشات والمقبلات والمشروبات، مع إمكانية اختيار الأحجام والإضافات وإرسال الطلب مباشرة عبر واتساب.'
              : 'Our demo menu showcases main courses, sandwiches, sides, and beverages with full size and extra customization plus direct WhatsApp checkout.'}
          </p>
        </div>
      </section>

      {/* Food Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
          {lang === 'ar' ? 'صور من أطباقنا' : 'Dishes Gallery'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { src: RESTAURANT_IMAGES.dish1, labelAr: 'الأطباق الرئيسية' },
            { src: RESTAURANT_IMAGES.dish2, labelAr: 'السندوتشات واللفائف' },
            { src: RESTAURANT_IMAGES.dish3, labelAr: 'المقبلات والمشروبات' },
            { src: RESTAURANT_IMAGES.offer, labelAr: 'عروض الكومبو' },
          ].map((item, idx) => (
            <div key={idx} className="aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#20201E]/10">
              <ResilientImage
                src={item.src}
                alt={item.labelAr}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Brand Identity */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl p-8 border border-[#20201E]/10 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#A52D25]">
              {lang === 'ar' ? 'الهوية البصرية للعلامة' : 'Brand Identity'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#20201E]">
              {lang === 'ar' ? `هوية ${settings.brandNameAr}` : `The ${settings.brandNameEn} Visual Identity`}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {brandPalette.map((swatch) => (
              <div
                key={swatch.nameEn}
                className="rounded-xl border border-[#20201E]/10 overflow-hidden"
              >
                <div className="h-16" style={{ backgroundColor: swatch.hex }} />
                <div className="p-3 bg-[#F6F0E5]/40">
                  <p className="text-xs font-bold text-[#20201E]">
                    {lang === 'ar' ? swatch.nameAr : swatch.nameEn}
                  </p>
                  <p className="text-xs text-[#77736D] tabular-nums" dir="ltr">
                    {swatch.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
