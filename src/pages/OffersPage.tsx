import { Calendar, ShoppingBag, Tag } from 'lucide-react';
import { m } from 'motion/react';
import { MenuCardSkeleton } from '../components/MenuCardSkeleton.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import { formatPrice } from '../utils/format.ts';

export function OffersPage() {
  const { store, loading, lang, addOfferToCart, navigate } = useStore();
  const { offers, settings } = store;

  const getTypeLabel = (offerType: 'featured' | 'combo' | 'family') => {
    if (offerType === 'combo') return lang === 'ar' ? 'وجبة كومبو' : 'Meal Combo';
    if (offerType === 'family') return lang === 'ar' ? 'وجبة عائلية' : 'Family Meal';
    return lang === 'ar' ? 'عرض مميز' : 'Featured Offer';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Promotional Banner */}
      <section className="bg-[#20201E] text-[#F6F0E5] rounded-2xl p-8 sm:p-10 border border-[#D5A451]/30 space-y-3">
        <p className="text-xs font-semibold text-[#D5A451]">
          {lang === 'ar' ? `عروض ${settings.brandNameAr}` : `${settings.brandNameEn} Offers`}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          {lang === 'ar' ? 'العروض الخاصة والوجبات' : 'Special Offers & Meal Combos'}
        </h1>
        <p className="text-sm sm:text-base text-[#F6F0E5]/80 max-w-2xl leading-relaxed">
          {lang === 'ar'
            ? `اطلب وجبات التوفير والعروض العائلية والكومبو مباشرة بأفضل سعر وجودة من مطعم ${settings.brandNameAr}.`
            : `Order exclusive meal bundles, family platters, and value combos directly from ${settings.brandNameEn}.`}
        </p>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((idx) => (
            <MenuCardSkeleton key={idx} />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#20201E]/10 space-y-4">
          <Tag className="w-10 h-10 text-[#77736D] mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#20201E]">
              {lang === 'ar' ? 'لا توجد عروض نشطة حالياً' : 'No Active Offers Right Now'}
            </h2>
            <p className="text-sm text-[#77736D] max-w-md mx-auto">
              {lang === 'ar'
                ? 'يمكنك تصفح قائمة الطعام الكاملة لاختيار أطباقك المفضلة.'
                : 'Explore our full menu to pick your favorite dishes.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-5 py-2.5 bg-[#A52D25] text-white text-sm font-bold rounded-xl cursor-pointer"
          >
            {lang === 'ar' ? 'تصفح المنيو' : 'Browse Menu'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="bg-white rounded-2xl border border-[#20201E]/10 overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] w-full bg-[#20201E]/5">
                <ResilientImage
                  src={offer.imageUrl}
                  alt={lang === 'ar' ? offer.titleAr : offer.titleEn}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#77736D]">
                    <span className="font-semibold text-[#A52D25]">
                      {getTypeLabel(offer.offerType)}
                    </span>
                    {(offer.startDate || offer.endDate) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#D5A451]" />
                          {offer.startDate && <span>{offer.startDate}</span>}
                          {offer.endDate && <span>→ {offer.endDate}</span>}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#20201E]">
                    {lang === 'ar' ? offer.titleAr : offer.titleEn}
                  </h2>

                  <p className="text-sm text-[#77736D] leading-relaxed">
                    {lang === 'ar' ? offer.descriptionAr : offer.descriptionEn}
                  </p>

                  {(offer.itemsSummaryAr || offer.itemsSummaryEn) && (
                    <p className="text-xs font-medium text-[#20201E]/80 bg-[#F6F0E5]/70 px-3 py-2 rounded-lg">
                      {lang === 'ar' ? offer.itemsSummaryAr : offer.itemsSummaryEn}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#20201E]/10 flex items-center justify-between gap-4">
                  <span className="font-display text-2xl font-bold text-[#20201E] tabular-nums">
                    {formatPrice(offer.price, lang, settings)}
                  </span>

                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.1 }}
                    onClick={() => addOfferToCart(offer)}
                    className="px-5 py-2.5 bg-[#A52D25] hover:bg-[#8E251E] text-white text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'اطلب العرض' : 'Add Offer'}</span>
                  </m.button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
