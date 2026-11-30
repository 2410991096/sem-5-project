import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export function Avatar({
  src,
  alt = '',
  name = '',
  size = 'md',
  className = '',
  onClick,
}) {
  const [imageError, setImageError] = useState(false);

  // Generate initials from name or alt
  const getInitials = (text) => {
    if (!text) return 'U';
    const trimmed = text.trim();
    if (trimmed.length <= 2) return trimmed.toUpperCase();
    const parts = trimmed.split(/[\s._-]+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  };

  const initials = getInitials(name || alt);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-24 h-24 text-2xl',
  };

  const hasValidImage = src && !imageError;

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative rounded-full shrink-0 flex items-center justify-center overflow-hidden font-medium select-none',
        sizeClasses[size] || sizeClasses.md,
        hasValidImage ? 'bg-line/40' : 'bg-ink text-white',
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : '',
        className
      )}
    >
      {hasValidImage ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          className="w-full h-full object-cover rounded-full"
          onError={() => setImageError(true)}
        />
      ) : (
        <span className="font-semibold tracking-wider">{initials}</span>
      )}
    </div>
  );
}

export default Avatar;
