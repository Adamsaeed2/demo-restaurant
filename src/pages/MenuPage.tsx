import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Search, SlidersHorizontal } from 'lucide-react';
import { MenuCardSkeleton } from '../components/MenuCardSkeleton.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { useStore } from '../context/StoreContext.tsx';

type SortOrder = 'default' | 'price-asc' | 'price-desc';

export function MenuPage() {
  const { store, loading, lang, currentPath } = useStore();
  const { categories, products } = store;

  const queryCategory = useMemo(() => {
    const query = currentPath.split('?')[1];
    if (!query) return 'all';
    const params = new URLSearchParams(query);
    return params.get('cat') || 'all';
  }, [currentPath]);

  const [selectedCategory, setSelectedCategory] = useState<string>(queryCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setSelectedCategory(queryCategory);
  }, [queryCategory]);

  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedCategory]);

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const nextUrl = categoryId === 'all' ? '/menu' : `/menu?cat=${encodeURIComponent(categoryId)}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const enabledCategoryIds = useMemo(
    () => new Set(categories.map((c) => c.id)),
    [categories],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      if (enabledCategoryIds.has(p.categoryId)) {
        counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
      }
    }
    return counts;
  }, [products, enabledCategoryIds]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!enabledCategoryIds.has(p.categoryId)) return false;
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (q) {
        const matchAr = p.nameAr.toLowerCase().includes(q) || p.descriptionAr.toLowerCase().includes(q);
        const matchEn = p.nameEn.toLowerCase().includes(q) || p.descriptionEn.toLowerCase().includes(q);
        return matchAr || matchEn;
      }
      return true;
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, enabledCategoryIds, selectedCategory, searchQuery, sortOrder]);

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.id === selectedCategory),
    [categories, selectedCategory],
  );

  const expandableCategories = useMemo(
    () => categories.filter((c) => c.isExpandablePlaceholder),
    [categories],
  );

  const toggleExpandable = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Menu Title */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#A52D25]">
          {lang === 'ar' ? 'اطلب أونلاين مباشرة' : 'Order Directly Online'}
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#20201E]">
          {lang === 'ar'
            ? `منيو ${store.settings.brandNameAr}`
            : `${store.settings.brandNameEn} Menu`}
        </h1>
      </div>

      {/* Sticky Search, Sort & Category Navigation */}
      <div className="sticky top-16 z-30 bg-[var(--brand-cream)]/95 backdrop-blur-md pt-1 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6">
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#20201E]/10 shadow-xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-8 relative">
              <Search className="w-4 h-4 text-[#77736D] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن صنف بالاسم (مثل: مشويات، برجر، بطاطس...)'
                    : 'Search menu items by name...'
                }
                className="w-full min-h-[44px] ps-10 pe-4 py-2 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm text-[#20201E] placeholder:text-[#77736D] focus:outline-none focus:border-[#D5A451]"
              />
            </div>

            <div className="md:col-span-4 relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#77736D] absolute start-3.5 pointer-events-none" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                aria-label={lang === 'ar' ? 'ترتيب الأسعار' : 'Sort by price'}
                className="w-full min-h-[44px] ps-10 pe-4 py-2 bg-[#F6F0E5]/50 border border-[#20201E]/15 rounded-xl text-sm text-[#20201E] focus:outline-none focus:border-[#D5A451]"
              >
                <option value="default">
                  {lang === 'ar' ? 'الترتيب الافتراضي' : 'Default Order'}
                </option>
                <option value="price-asc">
                  {lang === 'ar' ? 'السعر: من الأقل إلى الأعلى' : 'Price: Low to High'}
                </option>
                <option value="price-desc">
                  {lang === 'ar' ? 'السعر: من الأعلى إلى الأقل' : 'Price: High to Low'}
                </option>
              </select>
            </div>
          </div>

          {/* Horizontally Scrollable Category Navigation */}
          <nav
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 snap-x scroll-smooth"
            aria-label={lang === 'ar' ? 'أقسام المنيو' : 'Menu Categories'}
          >
            <button
              ref={selectedCategory === 'all' ? activeTabRef : null}
              type="button"
              onClick={() => handleSelectCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 snap-start cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#20201E] text-[#D5A451] ring-2 ring-[#D5A451]/45 shadow-xs'
                  : 'bg-[#F6F0E5]/80 text-[#20201E] hover:bg-[#F6F0E5] border border-[#20201E]/8'
              }`}
            >
              {lang === 'ar' ? 'جميع الأصناف' : 'All Items'}
              <span className="ms-1.5 opacity-75 tabular-nums">({products.length})</span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  ref={isSelected ? activeTabRef : null}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 snap-start cursor-pointer ${
                    isSelected
                      ? 'bg-[#20201E] text-[#D5A451] ring-2 ring-[#D5A451]/45 shadow-xs'
                      : 'bg-[#F6F0E5]/80 text-[#20201E] hover:bg-[#F6F0E5] border border-[#20201E]/8'
                  }`}
                >
                  <span>{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                  {count > 0 && (
                    <span className="ms-1.5 opacity-75 tabular-nums">({count})</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Skeleton Loader */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <MenuCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categories.find((c) => c.id === product.categoryId)}
              index={idx}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 sm:p-10 text-center border border-[#20201E]/10 space-y-3">
          <p className="font-display text-lg font-bold text-[#20201E]">
            {selectedCategoryObj && !searchQuery.trim()
              ? lang === 'ar'
                ? `لا توجد أصناف منشورة في قسم "${selectedCategoryObj.nameAr}" حالياً`
                : `No items currently listed in "${selectedCategoryObj.nameEn}"`
              : lang === 'ar'
                ? 'لا توجد أصناف مطابقة للبحث أو القسم المختار'
                : 'No matching items found'}
          </p>
          <p className="text-sm text-[#77736D] max-w-md mx-auto">
            {lang === 'ar'
              ? 'جرب البحث بكلمة أخرى أو تصفح جميع أقسام القائمة.'
              : 'Try another search term or view all available menu categories.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                handleSelectCategory('all');
                setSearchQuery('');
              }}
              className="min-h-[44px] px-5 py-2.5 bg-[#20201E] text-[#D5A451] text-xs font-bold rounded-xl cursor-pointer"
            >
              {lang === 'ar' ? 'عرض جميع الأصناف' : 'Show All Items'}
            </button>
          </div>
        </div>
      )}

      {/* Additional Expandable Sections */}
      {expandableCategories.some((c) => products.some((p) => p.categoryId === c.id)) && (
        <section className="pt-4 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#20201E]">
            {lang === 'ar' ? 'أقسام إضافية' : 'Additional Sections'}
          </h2>
          <div className="space-y-3">
            {expandableCategories
              .filter((c) => products.some((p) => p.categoryId === c.id))
              .map((cat) => {
                const isOpen = Boolean(expandedSections[cat.id]);
                const catProducts = products.filter((p) => p.categoryId === cat.id);
                return (
                  <div
                    key={cat.id}
                    className="bg-white rounded-xl border border-[#20201E]/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpandable(cat.id)}
                      className="w-full min-h-[52px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 text-start hover:bg-[#F6F0E5]/40 transition-colors cursor-pointer"
                    >
                      <div>
                        <h3 className="font-display text-base font-bold text-[#20201E]">
                          {lang === 'ar' ? cat.nameAr : cat.nameEn}
                        </h3>
                        <p className="text-xs text-[#77736D]">
                          {lang === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-semibold text-[#77736D] tabular-nums">
                          {lang === 'ar' ? `${catProducts.length} صنف` : `${catProducts.length} items`}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#20201E]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#20201E]" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-4 sm:p-5 border-t border-[#20201E]/10 bg-[#F6F0E5]/30">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                          {catProducts.map((prod, idx) => (
                            <ProductCard key={prod.id} product={prod} category={cat} index={idx} />
                          ))}
                        </div>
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
