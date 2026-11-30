import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useToastStore } from '@/store/toastStore';

export function Toast() {
  const { toasts, removeToast } = useToastStore();

  if (!toasts || toasts.length === 0) return null;

  return (
    <aside
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2.5 max-w-md w-full px-4 pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => removeToast(toast.id)}
        />
      ))}
    </aside>
  );
}

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, toast.duration || 4500);

    return () => clearTimeout(timer);
  }, [toast.duration, onDismiss]);

  return (
    <div
      role="status"
      className="pointer-events-auto bg-card border border-line rounded-card px-4 py-3 shadow-lg flex items-center justify-between gap-3 w-full max-w-sm animate-in slide-in-from-top-4 duration-300 ease-out fade-in transition-all"
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Ripple icon or user avatar */}
        <div className="relative shrink-0">
          {toast.avatar ? (
            <Avatar src={toast.avatar} name={toast.username || 'Ripple'} size="sm" />
          ) : (
            <span className="w-8 h-8 rounded-full bg-accent-light flex items-center justify-center text-accent">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
                <circle cx="12" cy="12" r="9.5" stroke="#F2501F" strokeWidth="1.8" opacity="0.35" />
                <circle cx="12" cy="12" r="6" stroke="#F2501F" strokeWidth="1.8" opacity="0.7" />
                <circle cx="12" cy="12" r="2.5" fill="#F2501F" />
              </svg>
            </span>
          )}
        </div>

        {/* Message */}
        <div className="min-w-0 text-xs">
          <p className="font-semibold text-ink truncate leading-tight">
            {toast.message}
          </p>
          {toast.subtext && (
            <p className="text-[11px] text-muted truncate mt-0.5">
              {toast.subtext}
            </p>
          )}
        </div>
      </div>

      {/* Dismiss button */}
      <button
        onClick={onDismiss}
        className="text-muted hover:text-ink p-1 rounded-full hover:bg-cream transition-colors shrink-0"
        aria-label="Dismiss toast"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default Toast;
