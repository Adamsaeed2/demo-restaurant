import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { m } from 'motion/react';
import { MenuCardSkeleton } from '../components/MenuCardSkeleton.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { RESTAURANT_IMAGES } from '../data/initialStore.ts';
import { formatPrice, isRestaurantOpenNow } from '../utils/format.ts';

export function HomePage() {
  const { store, loading, lang, navigate, addOfferToCart } = useStore();
  const { products, categories, offers, branches, settings } = store;
  const [openFaqId, setOpenFaqId] = useState<string | null>(settings.faqs[0]?.id || null);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  const primaryBranch = branches[0];
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const openStatus = isRestaurantOpenNow(settings, primaryBranch);

  const whyChooseItems = [
    {
      titleAr: 'جودة وتجربة متكاملة',
      titleEn: 'Consistent Quality',
      descAr: 'أطباق متنوعة محضرة بعناية مع خيارات تخصيص الأحجام والإضافات حسب الطلب.',
      descEn: 'Curated dishes prepared fresh with flexible size and add-on customization.',
      icon: Sparkles,
    },
    {
      titleAr: 'تنوع يناسب الجميع',
      titleEn: 'Variety for Every Taste',
      descAr: 'أقسام منظمة تشمل الأطباق الرئيسية والسندوتشات والمقبلات والمشروبات.',
      descEn: 'Organized categories covering main platters, sandwiches, sides, and beverages.',
      icon: Utensils,
    },
    {
      titleAr: 'طلب أونلاين وتأكيد عبر واتساب',
      titleEn: 'Direct WhatsApp Ordering',
      descAr: 'جهز طلبك من المنيو وأرسله مباشرة إلى واتساب مع دفع كاش عند الاستلام.',
      descEn: 'Build your order from the menu and send it straight to WhatsApp with cash payment.',
      icon: CheckCircle2,
    },
    {
      titleAr: 'توصيل أو استلام مباشر',
      titleEn: 'Delivery or Direct Pickup',
      descAr: 'اختر توصيل الطلب إلى عنوانك أو الاستلام المباشر بكل سهولة.',
      descEn: 'Choose convenient home delivery or quick direct pickup.',
      icon: ShoppingBag,
    },
  ];

  const galleryItems = [
    {
      src: RESTAURANT_IMAGES.dish1,
      captionAr: 'الأطباق الرئيسية والمشويات',
      captionEn: 'Main dishes & grill platters',
      posClass: 'object-center',
    },
    {
      src: RESTAURANT_IMAGES.dish2,
      captionAr: 'السندوتشات واللفائف الطازجة',
      captionEn: 'Fresh sandwiches & wraps',
      posClass: 'object-center',
    },
    {
      src: RESTAURANT_IMAGES.dish3,
      captionAr: 'المقبلات والمشروبات الباردة',
      captionEn: 'Crispy sides & beverages',
      posClass: 'object-center',
    },
    {
      src: RESTAURANT_IMAGES.offer,
      captionAr: 'عروض الوجبات والكومبو',
      captionEn: 'Combo meal offers',
      posClass: 'object-center',
    },
    {
      src: RESTAURANT_IMAGES.heroFeast,
      captionAr: 'تجهيز وتقديم الطلبات',
      captionEn: 'Dining showcase',
      posClass: 'object-center',
    },
    {
      src: RESTAURANT_IMAGES.interior,
      captionAr: 'أجواء وصالة الاستقبال',
      captionEn: 'Restaurant interior placeholder',
      posClass: 'object-center',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Hero Section */}
      <section className="relative bg-[#20201E] text-[#F6F0E5] overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={RESTAURANT_IMAGES.heroFeast}
            alt={lang === 'ar' ? `واجهة ${settings.brandNameAr}` : `${settings.brandNameEn} Showcase`}
            width={1280}
            height={714}
            priority
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#20201E] via-[#20201E]/75 to-[#20201E]/40"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="font-semibold text-[#D5A451] tracking-wide">
                {lang === 'ar'
                  ? `${settings.brandNameAr} · نموذج تجريبي من تصميم آدم`
                  : `${settings.brandNameEn} · نموذج تجريبي من تصميم آدم`}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                  openStatus.isOpen
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? openStatus.labelAr : openStatus.labelEn}</span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight text-white [text-wrap:balance]">
              {lang === 'ar' ? settings.content.heroHeadlineAr : settings.content.heroHeadlineEn}
            </h1>

            <p className="text-base sm:text-lg text-[#F6F0E5]/90 leading-relaxed max-w-xl">
              {lang === 'ar' ? settings.content.heroDescAr : settings.content.heroDescEn}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="min-h-[46px] px-6 py-3 bg-[#D5A451] hover:bg-[#C49442] text-[#20201E] font-display text-sm sm:text-base font-bold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{lang === 'ar' ? 'اكتشف المنيو واطلب' : 'Explore Menu'}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="min-h-[46px] px-6 py-3 bg-[#A52D25] hover:bg-[#8E251E] text-white font-display text-sm sm:text-base font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'ar' ? 'السلة وإتمام الطلب' : 'Order Now'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#20201E]/10 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#A52D25]">
              {lang === 'ar' ? 'اختيارات مميزة من القائمة' : 'Featured Menu Highlights'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'الأصناف الأكثر طلباً' : 'Popular Dishes'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="text-sm font-bold text-[#20201E] hover:text-[#A52D25] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span>{lang === 'ar' ? 'عرض المنيو بالكامل' : 'View Full Menu'}</span>
            <ArrowIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? [1, 2, 3, 4, 5, 6].map((idx) => <MenuCardSkeleton key={idx} />)
            : displayProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categories.find((c) => c.id === product.categoryId)}
                  index={idx}
                />
              ))}
        </div>
      </section>

      {/* Food Categories */}
      <section className="bg-white border-y border-[#20201E]/8 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold text-[#A52D25]">
              {lang === 'ar' ? 'تصفح حسب القسم' : 'Browse by Category'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'أقسام المأكولات' : 'Food Categories'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/menu?cat=${cat.id}`)}
                  className="group text-start bg-[#F6F0E5]/70 hover:bg-[#20201E] hover:text-[#F6F0E5] rounded-xl p-5 border border-[#20201E]/10 transition-colors duration-200 flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold">
                        {lang === 'ar' ? cat.nameAr : cat.nameEn}
                      </h3>
                      {count > 0 && (
                        <span className="text-xs font-semibold text-[#77736D] group-hover:text-[#D5A451] tabular-nums">
                          {lang === 'ar' ? `${count} صنف` : `${count} items`}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#77736D] group-hover:text-[#F6F0E5]/75 line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#A52D25] group-hover:text-[#D5A451] inline-flex items-center gap-1">
                    <span>{lang === 'ar' ? 'استعراض القسم' : 'Browse Section'}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      {offers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#A52D25]">
                {lang === 'ar' ? 'باقات التوفير والوجبات' : 'Value Bundles & Combos'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
                {lang === 'ar' ? 'العروض الخاصة' : 'Special Offers'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/offers')}
              className="text-sm font-bold text-[#20201E] hover:text-[#A52D25] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{lang === 'ar' ? 'جميع العروض' : 'All Offers'}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {offers.slice(0, 2).map((offer) => (
              <div
                key={offer.id}
                className="bg-[#20201E] text-[#F6F0E5] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 border border-[#D5A451]/25"
              >
                <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto">
                  <ResilientImage
                    src={offer.imageUrl}
                    alt={lang === 'ar' ? offer.titleAr : offer.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#D5A451]">
                      <span>{lang === 'ar' ? 'عرض حصري' : 'Active Offer'}</span>
                      {(offer.startDate || offer.endDate) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {offer.startDate} {offer.endDate ? `— ${offer.endDate}` : ''}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {lang === 'ar' ? offer.titleAr : offer.titleEn}
                    </h3>
                    <p className="text-sm text-[#F6F0E5]/80 leading-relaxed">
                      {lang === 'ar' ? offer.descriptionAr : offer.descriptionEn}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/10">
                    <span className="font-display text-xl font-bold text-[#D5A451] tabular-nums">
                      {formatPrice(offer.price, lang, settings)}
                    </span>
                    <m.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.1 }}
                      onClick={() => addOfferToCart(offer)}
                      className="px-4 py-2 bg-[#D5A451] hover:bg-[#C49442] text-[#20201E] text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'ar' ? 'إضافة للسلة' : 'Add to Cart'}
                    </m.button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Demo Restaurant */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#A52D25]">
            {lang === 'ar' ? `تجربة ${settings.brandNameAr}` : `Why ${settings.brandNameEn}`}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
            {lang === 'ar'
              ? `لماذا تختار ${settings.brandNameAr}؟`
              : `Why Choose ${settings.brandNameEn}`}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {whyChooseItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl p-6 border border-[#20201E]/10 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F6F0E5] text-[#A52D25] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#20201E]">
                  {lang === 'ar' ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-sm text-[#77736D] leading-relaxed">
                  {lang === 'ar' ? item.descAr : item.descEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Food Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#A52D25]">
            {lang === 'ar' ? `من مطبخ ${settings.brandNameAr}` : 'Culinary Showcase'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'معرض الأطباق' : 'Food Gallery'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryItems.map((item, idx) => (
            <figure
              key={idx}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#20201E] border border-[#20201E]/10"
            >
              <ResilientImage
                src={item.src}
                alt={lang === 'ar' ? item.captionAr : item.captionEn}
                className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${item.posClass}`}
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#20201E]/90 via-[#20201E]/45 to-transparent text-xs font-semibold text-[#F6F0E5]">
                {lang === 'ar' ? item.captionAr : item.captionEn}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      {settings.testimonials && settings.testimonials.length > 0 && (
        <section className="bg-white border-y border-[#20201E]/8 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#A52D25]">
                {lang === 'ar' ? 'تجارب تجريبية من الزوار' : 'Guest Reviews'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
                {lang === 'ar' ? 'آراء عملائنا' : 'What Our Guests Say'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {settings.testimonials.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#F6F0E5]/60 rounded-xl p-6 border border-[#20201E]/10 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#D5A451]" aria-hidden="true">
                      {Array.from({ length: Math.min(5, Math.max(1, rev.rating || 5)) }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#20201E] leading-relaxed">
                      {lang === 'ar' ? rev.commentAr : rev.commentEn}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#77736D]">
                    <span className="text-[#20201E]">{lang === 'ar' ? rev.nameAr : rev.nameEn}</span>
                    {(rev.areaAr || rev.areaEn) && (
                      <span> · {lang === 'ar' ? rev.areaAr : rev.areaEn}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion Section */}
      {settings.faqs && settings.faqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-1.5">
            <p className="text-xs font-semibold text-[#A52D25] inline-flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'أسئلة متكررة' : 'Frequently Asked Questions'}</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'الأسئلة الشائعة' : 'FAQ'}
            </h2>
          </div>

          <div className="space-y-3">
            {settings.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white rounded-xl border border-[#20201E]/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-start font-display text-sm sm:text-base font-bold text-[#20201E] hover:bg-[#F6F0E5]/40 transition-colors cursor-pointer"
                  >
                    <span>{lang === 'ar' ? faq.questionAr : faq.questionEn}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#A52D25] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#77736D] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#77736D] leading-relaxed border-t border-[#20201E]/5 pt-3">
                      {lang === 'ar' ? faq.answerAr : faq.answerEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}
