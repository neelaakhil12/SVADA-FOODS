import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

/**
 * Renders an image or a clean SVADA fallback placeholder when src is empty or fails to load.
 */
export default function SafeImage({
  src,
  alt = '',
  className = '',
  fallbackLabel = '',
  compact = false,
  ...imgProps
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const trimmedSrc = typeof src === 'string' ? src.trim() : '';
  const showFallback = !trimmedSrc || failedSrc === trimmedSrc;

  if (showFallback) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Image unavailable'}
        className="w-full h-full flex flex-col items-center justify-center bg-[#FAF7F2] text-[#C2824B]/70 select-none p-2 text-center"
      >
        <ImageIcon className={compact ? 'h-5 w-5 opacity-70' : 'h-8 w-8 mb-1.5 opacity-70'} />
        {!compact && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3B1E0A]/50 line-clamp-2">
            {fallbackLabel || alt || 'Image Coming Soon'}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={trimmedSrc}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(trimmedSrc)}
      {...imgProps}
    />
  );
}
