import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  fallbackLabel,
  width,
  height,
  className = '',
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-metallic-navy p-4 text-center text-white/90 ${className}`}
      >
        <span className="font-heading text-sm font-semibold tracking-wide uppercase">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
