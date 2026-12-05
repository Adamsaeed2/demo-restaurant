import React, { useState } from 'react';
import { Check, Eye, ShoppingBag } from 'lucide-react';
import { m } from 'motion/react';
import { useStore } from '../context/StoreContext.tsx';
import type { Category, Product } from '../types/restaurant.ts';
import { formatPrice, sortProductSizes } from '../utils/format.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductCardProps {
  product: Product;
  category?: Category;
  index?: number;
}

export function ProductCard({ product, category, index = 0 }: ProductCardProps) {
  const { store, lang, openProductModal, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const categoryName = category ? (lang === 'ar' ? category.nameAr : category.nameEn) : '';
  const imagePos = product.imagePosition || 'object-center';
  const sortedSizes = sortProductSizes(product.sizes || []);
  const staggerDelay = Math.min(index % 6, 5) * 0.035;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.available) return;
    addToCart({
      product,
      quantity: 1,
      selectedSize: sortedSizes.length > 0 ? sortedSizes[0] : null,
      openDrawer: false,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <m.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.24, delay: staggerDelay, ease: 'easeOut' }}
      className="group bg-white rounded-xl border border-[#20201E]/10 overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md cursor-pointer"
      onClick={() => openProductModal(product)}
    >
      <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-[#20201E]/5">
        <ResilientImage
          src={product.imageUrl}
          alt={name}
          fallbackLabel={name}
          className={`w-full h-full object-cover ${imagePos} transition-transform duration-300 group-hover:scale-[1.03]`}
        />
        {!product.available && (
          <div className="absolute inset-0 bg-[#20201E]/70 flex items-center justify-center">
            <span className="px-3.5 py-1.5 bg-[#A52D25] text-white text-xs font-bold rounded-lg">
              {lang === 'ar' ? 'نفدت الكمية' : 'Sold Out'}
            </span>
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#77736D]">
            {categoryName && <span>{categoryName}</span>}
            {categoryName && <span aria-hidden="true">·</span>}
            <span className={product.available ? 'text-[#20201E]/80 font-medium' : 'text-[#A52D25] font-bold'}>
              {product.available
                ? lang === 'ar'
                  ? 'متاح'
                  : 'Available'
                : lang === 'ar'
                  ? 'نفدت الكمية'
                  : 'Sold Out'}
            </span>
          </div>

          <h3 className="font-display text-base sm:text-lg font-bold text-[#20201E] leading-snug line-clamp-1">
            {name}
          </h3>

          {description && (
            <p className="text-xs sm:text-sm text-[#77736D] leading-relaxed line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#20201E]/8 flex flex-wrap items-center justify-between gap-2.5">
          <div className="font-display text-base sm:text-lg font-bold text-[#20201E] tabular-nums whitespace-nowrap">
            {formatPrice(product.price, lang, store.settings)}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openProductModal(product);
              }}
              className="min-h-[40px] px-3 py-2 text-xs font-semibold text-[#20201E] border border-[#20201E]/15 rounded-lg hover:border-[#D5A451] hover:bg-[#F6F0E5]/60 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={lang === 'ar' ? `تخصيص ${name}` : `Customize ${name}`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تخصيص' : 'Customize'}</span>
            </button>

            <m.button
              type="button"
              disabled={!product.available}
              whileTap={product.available ? { scale: 0.94 } : undefined}
              transition={{ duration: 0.1 }}
              onClick={handleQuickAdd}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-[#20201E] text-[#D5A451]'
                  : 'bg-[#A52D25] text-white hover:bg-[#8E251E]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'تمت الإضافة' : 'Added'}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'أضف للسلة' : 'Add'}</span>
                </>
              )}
            </m.button>
          </div>
        </div>
      </div>
    </m.article>
  );
}
