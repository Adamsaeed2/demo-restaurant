export function MenuCardSkeleton() {
  return (
    <div
      className="bg-white rounded-xl border border-[#20201E]/10 overflow-hidden motion-safe:animate-pulse"
      aria-hidden="true"
    >
      <div className="aspect-[16/10] sm:aspect-[4/3] w-full bg-[#20201E]/10" />
      <div className="p-3.5 sm:p-5 space-y-3">
        <div className="h-3 w-20 bg-[#20201E]/10 rounded" />
        <div className="h-5 w-3/4 bg-[#20201E]/10 rounded" />
        <div className="h-3 w-full bg-[#20201E]/10 rounded" />
        <div className="pt-3 border-t border-[#20201E]/8 flex items-center justify-between gap-2.5">
          <div className="h-5 w-16 bg-[#20201E]/10 rounded" />
          <div className="flex items-center gap-2">
            <div className="h-10 w-16 bg-[#20201E]/10 rounded-lg" />
            <div className="h-10 w-24 bg-[#20201E]/10 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
