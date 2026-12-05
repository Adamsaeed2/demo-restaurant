import { useEffect, useState } from 'react';
import { Check, ExternalLink, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useStore } from '../context/StoreContext.tsx';
import type {
  Product,
  ProductExtra,
  ProductSize,
  RemovableIngredient,
} from '../types/restaurant.ts';
import {
  formatPrice,
  formatRemovedIngredientLabel,
  sortProductSizes,
} from '../utils/format.ts';
import { ResilientImage } from './ResilientImage.tsx';

function ProductDetailsModalBody({ modalProduct }: { modalProduct: Product }) {
  const {
    store,
    lang,
    closeProductModal,
    addToCart,
    navigate,
  } = useStore();

  const sortedSizes = sortProductSizes(modalProduct.sizes || []);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(() =>
    sortedSizes.length > 0 ? sortedSizes[0] : null,
  );
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<RemovableIngredient[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const nextSizes = sortProductSizes(modalProduct.sizes || []);
    setSelectedSize(nextSizes.length > 0 ? nextSizes[0] : null);
    setSelectedExtras([]);
    setRemovedIngredients([]);
    setQuantity(1);
    setNotes('');
  }, [modalProduct]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeProductModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeProductModal]);

  const category = store.categories.find((c) => c.id === modalProduct.categoryId);
  const name = lang === 'ar' ? modalProduct.nameAr : modalProduct.nameEn;
  const description = lang === 'ar' ? modalProduct.descriptionAr : modalProduct.descriptionEn;
  const baseUnitPrice = selectedSize ? selectedSize.price : modalProduct.price;
  const extrasTotal = selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const totalItemPrice = (baseUnitPrice + extrasTotal) * quantity;

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) => {
      const exists = prev.some((e) => e.id === extra.id);
      return exists ? prev.filter((e) => e.id !== extra.id) : [...prev, extra];
    });
  };

  const toggleRemoved = (ing: RemovableIngredient) => {
    setRemovedIngredients((prev) => {
      const exists = prev.some((r) => r.id === ing.id);
      return exists ? prev.filter((r) => r.id !== ing.id) : [...prev, ing];
    });
  };

  const handleAdd = () => {
    if (!modalProduct.available) return;
    addToCart({
      product: modalProduct,
      quantity,
      selectedSize,
      selectedExtras,
      removedIngredients,
      notes,
      openDrawer: false,
    });
    closeProductModal();
  };

  const removableList = modalProduct.removableIngredients || [];

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#20201E]/70 backdrop-blur-xs sm:p-4 no-print"
      onClick={closeProductModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <m.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full sm:max-w-2xl bg-white text-[#20201E] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col border border-[#D5A451]/25"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Image Banner */}
        <div className="relative h-52 sm:h-64 shrink-0 bg-[#20201E]/10">
          <ResilientImage
            src={modalProduct.imageUrl}
            alt={name}
            fallbackLabel={name}
            width={800}
            height={597}
            priority
            className={`w-full h-full object-cover ${modalProduct.imagePosition || 'object-center'}`}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#20201E]/70 via-transparent to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={closeProductModal}
            className="absolute top-3 end-3 min-w-[40px] min-h-[40px] rounded-full bg-[#20201E]/80 text-[#F6F0E5] hover:bg-[#20201E] flex items-center justify-center cursor-pointer"
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const id = modalProduct.id;
              closeProductModal();
              navigate(`/product/${id}`);
            }}
            className="absolute top-3 start-3 min-h-[36px] px-3 py-1.5 rounded-full bg-[#20201E]/80 text-[#D5A451] hover:bg-[#20201E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'صفحة الصنف' : 'Full Page'}</span>
          </button>

          <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-3 text-white">
            <div>
              {category && (
                <p className="text-xs font-semibold text-[#D5A451]">
                  {lang === 'ar' ? category.nameAr : category.nameEn}
                </p>
              )}
              <h2 id="modal-product-title" className="font-display text-xl sm:text-2xl font-bold">
                {name}
              </h2>
            </div>
            <span className="font-display text-lg sm:text-xl font-bold text-[#D5A451] bg-[#20201E]/90 px-3 py-1 rounded-xl tabular-nums shrink-0">
              {formatPrice(baseUnitPrice, lang, store.settings)}
            </span>
          </div>
        </div>

        {/* Scrollable Options Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!modalProduct.available && (
            <div className="p-3 rounded-xl bg-[#A52D25]/10 border border-[#A52D25]/30 text-xs font-bold text-[#A52D25]">
              {lang === 'ar'
                ? 'هذا الصنف غير متاح حالياً (نفد من المطبخ).'
                : 'This item is currently sold out.'}
            </div>
          )}

          {description && (
            <p className="text-sm text-[#77736D] leading-relaxed">{description}</p>
          )}

          {/* Sizes */}
          {sortedSizes.length > 0 && (
            <div className="space-y-2">
              <label className="block text-sm font-bold text-[#20201E]">
                {lang === 'ar' ? 'اختر الحجم' : 'Select Size'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sortedSizes.map((size) => {
                  const active = selectedSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#20201E] text-[#D5A451] border-[#20201E]'
                          : 'bg-[#F6F0E5]/50 text-[#20201E] border-[#20201E]/15 hover:border-[#D5A451]'
                      }`}
                    >
                      <span>{lang === 'ar' ? size.nameAr : size.nameEn}</span>
                      <span className="tabular-nums">{formatPrice(size.price, lang, store.settings)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Add-ons */}
          {modalProduct.extras.length > 0 && (
            <div className="space-y-2">
              <label className="block text-sm font-bold text-[#20201E]">
                {lang === 'ar' ? 'إضافات اختيارية' : 'Optional Add-ons'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modalProduct.extras.map((extra) => {
                  const checked = selectedExtras.some((e) => e.id === extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleExtra(extra)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#20201E] text-[#F6F0E5] border-[#20201E]'
                          : 'bg-[#F6F0E5]/40 text-[#20201E] border-[#20201E]/15 hover:border-[#D5A451]'
                      }`}
                    >
                      <span className="text-xs font-semibold flex items-center gap-2">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked ? 'bg-[#D5A451] border-[#D5A451] text-[#20201E]' : 'border-[#20201E]/25'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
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
            <div className="space-y-2">
              <label className="block text-sm font-bold text-[#20201E]">
                {lang === 'ar' ? 'مكونات يمكن إزالتها (بدون)' : 'Removable Ingredients'}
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
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isRemoved
                          ? 'bg-[#A52D25] text-white border-[#A52D25]'
                          : 'bg-[#F6F0E5]/50 text-[#20201E] border-[#20201E]/15 hover:border-[#A52D25]'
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

          {/* Special Notes */}
          <div className="space-y-1.5">
            <label htmlFor="modal-item-notes" className="block text-sm font-bold text-[#20201E]">
              {lang === 'ar' ? 'ملاحظات خاصة على الصنف' : 'Special Instructions'}
            </label>
            <textarea
              id="modal-item-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'مثال: تحميص زيادة، تقطيع أنصاف، صوص جانبي...'
                  : 'e.g., Extra toasted, cut in halves, sauce on the side...'
              }
              className="w-full px-3.5 py-2 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm text-[#20201E] placeholder:text-[#77736D] focus:outline-none focus:border-[#D5A451]"
            />
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="p-4 sm:p-5 bg-[#F6F0E5]/70 border-t border-[#20201E]/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="min-h-[46px] inline-flex items-center justify-between border border-[#20201E]/20 rounded-xl bg-white px-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-[#A52D25] cursor-pointer"
              aria-label={lang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 font-display text-base font-bold tabular-nums">{quantity}</span>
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
            disabled={!modalProduct.available}
            whileTap={modalProduct.available ? { scale: 0.97 } : undefined}
            transition={{ duration: 0.1 }}
            onClick={handleAdd}
            className="flex-1 min-h-[46px] py-3 px-5 bg-[#A52D25] hover:bg-[#8E251E] disabled:opacity-45 disabled:cursor-not-allowed text-white font-display text-sm sm:text-base font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>
              {lang === 'ar' ? 'أضف للسلة' : 'Add to Cart'} ·{' '}
              <span className="tabular-nums">{formatPrice(totalItemPrice, lang, store.settings)}</span>
            </span>
          </m.button>
        </div>
      </m.div>
    </m.div>
  );
}

export function ProductDetailsModal() {
  const { modalProduct } = useStore();
  return (
    <AnimatePresence>
      {modalProduct && <ProductDetailsModalBody key={modalProduct.id} modalProduct={modalProduct} />}
    </AnimatePresence>
  );
}
