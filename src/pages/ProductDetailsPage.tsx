import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { m } from 'motion/react';
import { ProductCard } from '../components/ProductCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useStore } from '../context/StoreContext.tsx';
import type {
  ProductExtra,
  ProductSize,
  RemovableIngredient,
} from '../types/restaurant.ts';
import {
  formatPrice,
  formatRemovedIngredientLabel,
  sortProductSizes,
} from '../utils/format.ts';

export function ProductDetailsPage({ productId }: { productId: string }) {
  const { store, lang, navigate, addToCart } = useStore();
  const product = store.products.find((p) => p.id === productId);
  const category = product
    ? store.categories.find((c) => c.id === product.categoryId)
    : undefined;

  const sortedSizes = useMemo(
    () => (product ? sortProductSizes(product.sizes || []) : []),
    [product],
  );

  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(() =>
    sortedSizes.length > 0 ? sortedSizes[0] : null,
  );
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<RemovableIngredient[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedSize(sortedSizes.length > 0 ? sortedSizes[0] : null);
    setSelectedExtras([]);
    setRemovedIngredients([]);
    setQuantity(1);
    setNotes('');
  }, [product?.id, sortedSizes]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return store.products
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 3);
  }, [product, store.products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#20201E]">
          {lang === 'ar' ? 'الصنف غير موجود' : 'Product Not Found'}
        </h1>
        <p className="text-sm text-[#77736D]">
          {lang === 'ar'
            ? 'تعذر العثور على هذا الصنف في القائمة الحالية.'
            : 'This product could not be found in the current menu.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-5 py-2.5 bg-[#20201E] text-[#D5A451] text-sm font-bold rounded-xl cursor-pointer"
        >
          {lang === 'ar' ? 'العودة إلى المنيو' : 'Back to Menu'}
        </button>
      </div>
    );
  }

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const baseUnitPrice = selectedSize ? selectedSize.price : product.price;
  const extrasTotal = selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const totalItemPrice = (baseUnitPrice + extrasTotal) * quantity;

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) => {
      const exists = prev.some((e) => e.id === extra.id);
      if (exists) return prev.filter((e) => e.id !== extra.id);
      return [...prev, extra];
    });
  };

  const toggleRemoved = (ing: RemovableIngredient) => {
    setRemovedIngredients((prev) => {
      const exists = prev.some((r) => r.id === ing.id);
      return exists ? prev.filter((r) => r.id !== ing.id) : [...prev, ing];
    });
  };

  const handleAdd = () => {
    if (!product.available) return;
    addToCart({
      product,
      quantity,
      selectedSize,
      selectedExtras,
      removedIngredients,
      notes,
      openDrawer: false,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const imagePos = product.imagePosition || 'object-center';
  const removableList = product.removableIngredients || [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-12 sm:space-y-16">
      <div className="space-y-5 sm:space-y-6">
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="min-h-[40px] inline-flex items-center gap-2 text-sm font-semibold text-[#77736D] hover:text-[#20201E] transition-colors cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang === 'ar' ? 'العودة إلى المنيو' : 'Back to Menu'}</span>
        </button>

        {/* Contiguous Purchase Module */}
        <div className="bg-white rounded-2xl border border-[#20201E]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#20201E]/5">
            <ResilientImage
              src={product.imageUrl}
              alt={name}
              width={800}
              height={597}
              priority
              className={`w-full h-full object-cover ${imagePos}`}
            />
          </div>

          <div className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4 sm:space-y-5">
              <div className="flex items-center gap-2 text-xs text-[#77736D]">
                {category && <span>{lang === 'ar' ? category.nameAr : category.nameEn}</span>}
                {category && <span aria-hidden="true">·</span>}
                <span className={product.available ? 'text-[#20201E]' : 'text-[#A52D25] font-bold'}>
                  {product.available
                    ? lang === 'ar'
                      ? 'متاح للطلب'
                      : 'Available'
                    : lang === 'ar'
                      ? 'نفدت الكمية حالياً'
                      : 'Sold Out'}
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
                  {name}
                </h1>
                <p className="font-display text-2xl font-bold text-[#A52D25] tabular-nums">
                  {formatPrice(baseUnitPrice, lang, store.settings)}
                </p>
              </div>

              {description && (
                <p className="text-sm sm:text-base text-[#77736D] leading-relaxed">{description}</p>
              )}

              {/* Sizes */}
              {sortedSizes.length > 0 && (
                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-[#20201E]">
                    {lang === 'ar' ? 'الحجم المتاح' : 'Available Sizes'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {sortedSizes.map((size) => {
                      const active = selectedSize?.id === size.id;
                      return (
                        <button
                          key={size.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedSize(size)}
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#20201E] text-[#D5A451] border-[#20201E]'
                              : 'bg-[#F6F0E5]/50 text-[#20201E] border-[#20201E]/15 hover:border-[#D5A451]'
                          }`}
                        >
                          {lang === 'ar' ? size.nameAr : size.nameEn} ·{' '}
                          <span className="tabular-nums">{formatPrice(size.price, lang, store.settings)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Add-ons */}
              {product.extras.length > 0 && (
                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-[#20201E]">
                    {lang === 'ar' ? 'إضافات اختيارية' : 'Optional Add-ons'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.extras.map((extra) => {
                      const checked = selectedExtras.some((e) => e.id === extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          aria-pressed={checked}
                          onClick={() => toggleExtra(extra)}
                          className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#20201E] text-[#F6F0E5] border-[#20201E]'
                              : 'bg-[#F6F0E5]/40 text-[#20201E] border-[#20201E]/15 hover:border-[#D5A451]'
                          }`}
                        >
                          <span className="text-xs font-semibold">
                            {lang === 'ar' ? extra.nameAr : extra.nameEn}
                          </span>
                          <span className="text-xs font-bold text-[#D5A451] tabular-nums">
                            {extra.price > 0
                              ? `+${formatPrice(extra.price, lang, store.settings)}`
                              : lang === 'ar'
                                ? '0 ج.م'
                                : '0 EGP'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Removable Ingredients */}
              {removableList.length > 0 && (
                <div className="space-y-2.5">
                  <label className="block text-sm font-bold text-[#20201E]">
                    {lang === 'ar' ? 'إزالة مكونات (بدون)' : 'Removable Ingredients'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {removableList.map((ing) => {
                      const isRemoved = removedIngredients.some((r) => r.id === ing.id);
                      return (
                        <button
                          key={ing.id}
                          type="button"
                          aria-pressed={isRemoved}
                          onClick={() => toggleRemoved(ing)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            isRemoved
                              ? 'bg-[#A52D25] text-white border-[#A52D25]'
                              : 'bg-[#F6F0E5]/40 text-[#20201E] border-[#20201E]/15 hover:border-[#A52D25]'
                          }`}
                        >
                          {formatRemovedIngredientLabel(
                            lang === 'ar' ? ing.nameAr : ing.nameEn,
                            lang,
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Special Instructions */}
              <div className="space-y-2">
                <label htmlFor="product-notes" className="block text-sm font-bold text-[#20201E]">
                  {lang === 'ar' ? 'تعليمات خاصة (اختياري)' : 'Special Instructions (Optional)'}
                </label>
                <textarea
                  id="product-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'مثال: بدون مخلل، صوص إضافي...'
                      : 'e.g., No pickles, extra house sauce...'
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm text-[#20201E] placeholder:text-[#77736D] focus:outline-none focus:border-[#D5A451]"
                />
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="pt-4 border-t border-[#20201E]/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="min-h-[46px] inline-flex items-center justify-between border border-[#20201E]/20 rounded-xl bg-[#F6F0E5]/60 px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-[#A52D25] cursor-pointer"
                  aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-display text-base font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-[#A52D25] cursor-pointer"
                  aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <m.button
                type="button"
                disabled={!product.available}
                whileTap={product.available ? { scale: 0.97 } : undefined}
                transition={{ duration: 0.1 }}
                onClick={handleAdd}
                className="flex-1 min-h-[46px] py-3 px-6 bg-[#A52D25] hover:bg-[#8E251E] disabled:opacity-45 disabled:cursor-not-allowed text-white font-display text-sm sm:text-base font-bold rounded-xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>{lang === 'ar' ? 'تمت الإضافة إلى السلة' : 'Added to Cart'}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>
                      {lang === 'ar' ? 'أضف إلى السلة' : 'Add to Cart'} ·{' '}
                      <span className="tabular-nums">{formatPrice(totalItemPrice, lang, store.settings)}</span>
                    </span>
                  </>
                )}
              </m.button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'أصناف مشابهة من نفس القسم' : 'Related Dishes'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel, idx) => (
              <ProductCard key={rel.id} product={rel} category={category} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
