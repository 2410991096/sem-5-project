import { create } from 'zustand';

const INITIAL_BLOCKED_USERS = [
  {
    id: 'block-1',
    username: 'spambot99',
    name: 'Promotional Account',
    avatar: '',
    initials: 'SP',
    avatarColor: 'bg-muted',
  },
  {
    id: 'block-2',
    username: 'troll_critic',
    name: 'Anonymous Critic',
    avatar: '',
    initials: 'AC',
    avatarColor: 'bg-stone-500',
  },
];

export function normalizeUser(apiUser) {
  if (!apiUser) return null;
  const name = apiUser.name || apiUser.username || '';
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : (apiUser.username || 'U').slice(0, 2).toUpperCase();

  return {
    ...apiUser,
    handle: apiUser.handle || `@${apiUser.username}`,
    avatar: apiUser.avatar || apiUser.avatarUrl || '',
    avatarUrl: apiUser.avatarUrl || apiUser.avatar || '',
    initials: apiUser.initials || initials,
    stats: apiUser.stats || {
      posts: apiUser.postCount ?? 0,
      followers: apiUser.followerCount ?? 0,
      following: apiUser.followingCount ?? 0,
    },
  };
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('ripple_token') || localStorage.getItem('ripple_token') || null;
}

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  try {
    const storeToken = useAuthStore.getState?.()?.token;
    if (storeToken) return storeToken;
  } catch {}
  return getStoredToken();
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const raw = sessionStorage.getItem('ripple_user') || localStorage.getItem('ripple_user');
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const savedToken = getStoredToken();
const savedUser = getStoredUser();

export const useAuthStore = create((set, get) => ({
  token: savedToken,
  user: savedUser,
  isAuthenticated: Boolean(savedToken && savedUser),
  isInitialized: !savedToken, // true if no token to check, false if token needs verification
  isPrivateAccount: false,
  blockedUsers: INITIAL_BLOCKED_USERS,

  initAuth: async () => {
    const token = get().token || getStoredToken();
    if (!token) {
      set({ token: null, user: null, isAuthenticated: false, isInitialized: true });
      return;
    }

    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        const normalized = normalizeUser(data.user);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('ripple_user', JSON.stringify(normalized));
          localStorage.setItem('ripple_user', JSON.stringify(normalized));
        }
        set({
          token,
          user: normalized,
          isAuthenticated: true,
          isInitialized: true,
        });
      } else {
        // Token invalid, expired, or user deleted from database
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('ripple_token');
          sessionStorage.removeItem('ripple_user');
          localStorage.removeItem('ripple_token');
          localStorage.removeItem('ripple_user');
        }
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isInitialized: true,
        });
      }
    } catch {
      // Backend unreachable: keep cached state or set initialized
      set({ isInitialized: true });
    }
  },

  login: async (identifier, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          error: data.message || 'Invalid credentials',
        };
      }

      const normalized = normalizeUser(data.user);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('ripple_token', data.token);
        sessionStorage.setItem('ripple_user', JSON.stringify(normalized));
        localStorage.setItem('ripple_token', data.token);
        localStorage.setItem('ripple_user', JSON.stringify(normalized));
      }

      set({
        token: data.token,
        user: normalized,
        isAuthenticated: true,
        isInitialized: true,
      });

      return { success: true, user: normalized };
    } catch {
      return {
        success: false,
        error: 'Unable to connect to the server. Please ensure the backend is running.',
      };
    }
  },

  register: async ({ name, username, email, password }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, username, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          error: data.message || 'Registration failed',
        };
      }

      const normalized = normalizeUser(data.user);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('ripple_token', data.token);
        sessionStorage.setItem('ripple_user', JSON.stringify(normalized));
        localStorage.setItem('ripple_token', data.token);
        localStorage.setItem('ripple_user', JSON.stringify(normalized));
      }

      set({
        token: data.token,
        user: normalized,
        isAuthenticated: true,
        isInitialized: true,
      });

      return { success: true, user: normalized };
    } catch {
      return {
        success: false,
        error: 'Unable to connect to the server. Please ensure the backend is running.',
      };
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('ripple_token');
      sessionStorage.removeItem('ripple_user');
      localStorage.removeItem('ripple_token');
      localStorage.removeItem('ripple_user');
    }
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isInitialized: true,
    });
  },

  updateProfile: (updatedFields) => {
    set((state) => {
      if (!state.user) return state;
      const updatedUser = {
        ...state.user,
        ...updatedFields,
      };
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('ripple_user', JSON.stringify(updatedUser));
        localStorage.setItem('ripple_user', JSON.stringify(updatedUser));
      }
      return { user: updatedUser };
    });
  },

  togglePrivateAccount: () => {
    set((state) => ({ isPrivateAccount: !state.isPrivateAccount }));
  },

  unblockUser: (userId) => {
    set((state) => ({
      blockedUsers: state.blockedUsers.filter((u) => u.id !== userId),
    }));
  },

  blockUser: (userToBlock) => {
    set((state) => ({
      blockedUsers: [
        ...state.blockedUsers,
        {
          id: userToBlock.id || `block-${Date.now()}`,
          username: userToBlock.username || userToBlock.name,
          name: userToBlock.name || userToBlock.username,
          avatar: userToBlock.avatar || '',
          initials: (userToBlock.username || userToBlock.name || 'U')
            .slice(0, 2)
            .toUpperCase(),
          avatarColor: 'bg-muted',
        },
      ],
    }));
  },
}));

export const authStore = useAuthStore;
export default useAuthStore;
