import { useStore } from '../context/StoreContext.tsx';

export function NotFoundPage() {
  const { store, lang, navigate } = useStore();
  const { settings } = store;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
      <p className="font-display text-6xl font-extrabold text-[#D5A451] tabular-nums">404</p>
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#20201E]">
          {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
        </h1>
        <p className="text-sm sm:text-base text-[#77736D]">
          {lang === 'ar'
            ? `الرابط الذي طلبته غير متوفر في موقع ${settings.brandNameAr}.`
            : `The requested page could not be found on ${settings.brandNameEn}.`}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-[#20201E] text-[#D5A451] font-display text-sm font-bold rounded-xl cursor-pointer"
        >
          {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="px-6 py-3 bg-[#A52D25] text-white font-display text-sm font-bold rounded-xl cursor-pointer"
        >
          {lang === 'ar' ? 'تصفح المنيو' : 'Browse Menu'}
        </button>
      </div>
    </div>
  );
}
