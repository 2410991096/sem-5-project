import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className = '', variant = 'rect', ...props }) {
  const variantClasses = {
    rect: 'rounded-button',
    card: 'rounded-card',
    circle: 'rounded-full',
    text: 'rounded h-4 w-full',
  };

  return (
    <div
      className={cn(
        'animate-pulse bg-line/60',
        variantClasses[variant] || variantClasses.rect,
        className
      )}
      {...props}
    />
  );
}

export function PostSkeleton() {
  return (
    <div className="bg-card border border-line rounded-card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="w-10 h-10" />
        <div className="space-y-1.5 flex-1">
          <Skeleton variant="text" className="w-28 h-4" />
          <Skeleton variant="text" className="w-16 h-3" />
        </div>
      </div>
      <Skeleton variant="text" className="w-3/4 h-4" />
      <Skeleton variant="rect" className="w-full h-64 rounded-button" />
      <div className="flex justify-between items-center pt-2">
        <div className="flex gap-4">
          <Skeleton variant="text" className="w-14 h-4" />
          <Skeleton variant="text" className="w-14 h-4" />
        </div>
        <Skeleton variant="text" className="w-12 h-4" />
      </div>
    </div>
  );
}

export default Skeleton;
