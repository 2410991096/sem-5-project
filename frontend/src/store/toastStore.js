import { create } from 'zustand';

export const useToastStore = create((set, get) => ({
  toasts: [],

  addToast: (toast) => {
    const id = toast.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newToast = typeof toast === 'string'
      ? { id, message: toast, duration: 4000 }
      : { id, duration: 4000, ...toast };

    set((state) => ({
      toasts: [newToast, ...state.toasts],
    }));

    return id;
  },

  showToast: (toast) => {
    return get().addToast(toast);
  },

  // Helper for real-time ripple events: "New ripple from {username}"
  showRippleToast: (username, avatar, subtext) => {
    return get().addToast({
      username,
      avatar: avatar || '',
      message: `New ripple from ${username}`,
      subtext: subtext || 'Shared a new moment',
      duration: 4500,
    });
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

export default useToastStore;
