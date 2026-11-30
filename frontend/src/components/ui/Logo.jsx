import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

export function Logo({
  asLink = true,
  size = 'md',
  className = '',
  iconClassName = '',
  textClassName = '',
}) {
  const sizeConfig = {
    sm: {
      icon: 'w-5 h-5',
      text: 'text-xl',
      gap: 'gap-2',
    },
    md: {
      icon: 'w-6 h-6',
      text: 'text-2xl',
      gap: 'gap-2.5',
    },
    lg: {
      icon: 'w-8 h-8',
      text: 'text-3xl sm:text-4xl',
      gap: 'gap-3',
    },
  };

  const currentSize = sizeConfig[size] || sizeConfig.md;

  const content = (
    <span className={cn('inline-flex items-center select-none group', currentSize.gap, className)}>
      {/* Concentric rings icon that pulses slowly on hover only */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          currentSize.icon,
          'shrink-0 text-accent transition-transform duration-500 ease-out group-hover:scale-105 group-hover:animate-[pulse_2.5s_ease-in-out_infinite]',
          iconClassName
        )}
        aria-hidden="true"
      >
        {/* Outer concentric ring (lowest opacity) */}
        <circle
          cx="16"
          cy="16"
          r="13"
          stroke="#F2501F"
          strokeWidth="2"
          opacity="0.35"
          className="transition-opacity duration-300 group-hover:opacity-50"
        />
        {/* Middle concentric ring (medium opacity) */}
        <circle
          cx="16"
          cy="16"
          r="8.5"
          stroke="#F2501F"
          strokeWidth="2"
          opacity="0.65"
          className="transition-opacity duration-300 group-hover:opacity-85"
        />
        {/* Inner concentric core (full opacity) */}
        <circle
          cx="16"
          cy="16"
          r="4"
          stroke="#F2501F"
          strokeWidth="2.5"
          fill="#F2501F"
          opacity="1"
        />
      </svg>

      {/* Wordmark in Fraunces 700 */}
      <span
        className={cn(
          'font-logo font-bold tracking-tight text-ink leading-none transition-colors group-hover:text-ink/90',
          currentSize.text,
          textClassName
        )}
      >
        {BRAND.name}
      </span>
    </span>
  );

  if (asLink) {
    return (
      <Link to="/" className="inline-block focus:outline-none focus:ring-2 focus:ring-accent/30 rounded-button">
        {content}
      </Link>
    );
  }

  return content;
}

export default Logo;
