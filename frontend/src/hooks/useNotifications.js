import { useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * Custom hook for subscribing to and managing notifications.
 * Connects directly to backend REST API, with polling until WebSockets are enabled.
 */
export function useNotifications() {
  const store = useNotificationStore();
  const { fetchNotifications } = store;
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;

    // Initial fetch on mount
    fetchNotifications();

    // Regular interval to keep unread count and new notifications updated
    const interval = setInterval(() => {
      fetchNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, [isAuthenticated, fetchNotifications]);

  return store;
}

export default useNotifications;
