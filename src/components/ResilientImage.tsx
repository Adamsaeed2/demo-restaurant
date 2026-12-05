import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

function resolveOptimizedImageSrc(src: string): string {
  return src;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  width = 800,
  height = 597,
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveOptimizedImageSrc(src);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#20201E] via-[#2B2926] to-[#3A352E] text-[#D5A451] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed className="w-8 h-8 mb-2 opacity-80" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#F6F0E5]/85 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
