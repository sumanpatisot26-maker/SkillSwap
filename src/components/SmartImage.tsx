import { useState, type ReactNode } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
  eager?: boolean;
}

/**
 * Renders responsive cover photography with graceful fallback if loading fails.
 */
export function SmartImage({
  src,
  alt,
  className = '',
  fallback,
  eager = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
