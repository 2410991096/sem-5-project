import { create } from 'zustand';
import { useToastStore } from '@/store/toastStore';
import { getAuthToken } from '@/store/useAuthStore';
import { formatTimeAgo } from '@/lib/utils';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  /**
   * Fetch notifications from backend MongoDB API
   */
  fetchNotifications: async () => {
    const token = getAuthToken();
    if (!token) {
      set({ notifications: [], unreadCount: 0, isLoading: false });
      return;
    }

    set({ isLoading: true });
    try {
      const res = await fetch('/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        const formatted = (data.notifications || []).map((n) => ({
          ...n,
          time: n.createdAt ? formatTimeAgo(n.createdAt) : (n.time || 'Just now'),
        }));
        set({
          notifications: formatted,
          unreadCount:
            typeof data.unreadCount === 'number'
              ? data.unreadCount
              : formatted.filter((x) => !x.isRead).length,
        });
      }
    } catch (err) {
      console.warn('Failed to fetch notifications from backend:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Mark all notifications as read:
   * Clears tints and dots, sets nav badge count to 0 in MongoDB
   */
  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));

    const token = getAuthToken();
    if (token) {
      try {
        await fetch('/api/notifications/read-all', {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.warn('Failed to mark all as read on backend:', err);
      }
    }
  },

  /**
   * Mark a single notification as read
   */
  markAsRead: async (id) => {
    set((state) => {
      let wasUnread = false;
      const updated = state.notifications.map((n) => {
        if (n.id === id && !n.isRead) {
          wasUnread = true;
          return { ...n, isRead: true };
        }
        return n;
      });

      return {
        notifications: updated,
        unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
      };
    });

    const token = getAuthToken();
    if (token && id) {
      try {
        await fetch(`/api/notifications/${id}/read`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.warn('Failed to mark notification as read on backend:', err);
      }
    }
  },

  /**
   * Accept a follow request
   */
  acceptRequest: async (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => {
        if (n.id === id) {
          return { ...n, requestStatus: 'accepted', isRead: true };
        }
        return n;
      }),
    }));

    const token = getAuthToken();
    if (token && id) {
      try {
        await fetch(`/api/notifications/${id}/request`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'accept' }),
        });
      } catch (err) {
        console.warn('Failed to accept request on backend:', err);
      }
    }
  },

  /**
   * Decline a follow request
   */
  declineRequest: async (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => {
        if (n.id === id) {
          return { ...n, requestStatus: 'declined', isRead: true };
        }
        return n;
      }),
    }));

    const token = getAuthToken();
    if (token && id) {
      try {
        await fetch(`/api/notifications/${id}/request`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'decline' }),
        });
      } catch (err) {
        console.warn('Failed to decline request on backend:', err);
      }
    }
  },

  /**
   * Toggle follow back status
   */
  toggleFollowBack: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => {
        if (n.id === id) {
          return { ...n, isFollowingBack: !n.isFollowingBack };
        }
        return n;
      }),
    }));
  },
}));

export const useNotificationsStore = useNotificationStore;
export default useNotificationStore;
