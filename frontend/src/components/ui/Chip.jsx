import React from 'react';
import { cn } from '@/lib/utils';

export function Chip({
  children,
  active = false,
  variant = 'default',
  size = 'md',
  onClick,
  onRemove,
  icon,
  className = '',
  ...props
}) {
  const isClickable = Boolean(onClick);

  const baseStyles = 'inline-flex items-center font-medium rounded-full transition-all duration-150 select-none';

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1',
    md: 'text-xs px-3.5 py-1.5 gap-1.5',
    lg: 'text-sm px-4 py-2 gap-2',
  };

  const variants = {
    default: active
      ? 'bg-accent text-white shadow-sm'
      : 'bg-card text-ink border border-line hover:border-ink/20 hover:bg-cream/50',
    outline: active
      ? 'border-2 border-accent text-accent font-semibold bg-accent-light'
      : 'border border-line text-muted hover:text-ink hover:border-ink/20 bg-card',
    subtle: active
      ? 'bg-accent-light text-accent font-semibold'
      : 'bg-line/40 text-muted hover:text-ink hover:bg-line/70',
  };

  return (
    <span
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={cn(
        baseStyles,
        sizeClasses[size] || sizeClasses.md,
        variants[variant] || variants.default,
        isClickable && 'cursor-pointer active:scale-95',
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 -mr-1 hover:bg-black/10 rounded-full p-0.5"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}

export default Chip;
