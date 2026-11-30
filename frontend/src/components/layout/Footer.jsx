import React from 'react';
import { Logo } from '@/components/ui/Logo';
import { BRAND } from '@/config/brand';

export function Footer() {
  return (
    <footer className="border-t border-line/60 bg-cream/80 py-6 mt-12 text-xs text-muted">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Logo size="sm" asLink={false} />
          <span className="text-line">•</span>
          <span className="text-muted">{BRAND.tagline}</span>
        </div>
        <p className="text-[11px]">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
