import React from 'react';
import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export function PrivateAccountNotice() {
  return (
    <Card className="p-12 sm:p-16 text-center space-y-3 bg-card border border-line rounded-card shadow-card">
      <div className="w-12 h-12 rounded-full border border-line flex items-center justify-center mx-auto bg-cream/70 text-ink">
        <Lock className="w-5 h-5 stroke-[1.75]" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-ink">This account is private</h3>
        <p className="text-xs text-muted max-w-xs mx-auto">
          Follow to see their posts.
        </p>
      </div>
    </Card>
  );
}

export default PrivateAccountNotice;