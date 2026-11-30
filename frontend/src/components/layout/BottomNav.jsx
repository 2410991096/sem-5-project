import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Plus, Bell, User } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationsStore } from '@/store/useNotificationsStore';

export function BottomNav({ onOpenCreatePost }) {
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationsStore();

  const navItemClass = ({ isActive }) =>
    `flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] transition-colors ${
      isActive ? 'text-accent font-semibold' : 'text-muted hover:text-ink font-medium'
    }`;

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-cream/95 backdrop-blur-md border-t border-line h-16 px-2 flex items-center justify-around shadow-sm"
    >
      {/* 1. Home */}
      <NavLink to="/" end className={navItemClass}>
        <Home className="w-5 h-5 mb-0.5" />
        <span>Home</span>
      </NavLink>

      {/* 2. Explore */}
      <NavLink to="/explore" className={navItemClass}>
        <Compass className="w-5 h-5 mb-0.5" />
        <span>Explore</span>
      </NavLink>

      {/* 3. New Post (Center highlighted action) */}
      <button
        type="button"
        onClick={onOpenCreatePost}
        className="flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] text-ink font-medium group active:scale-95 transition-transform"
      >
        <span className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center shadow-md -mt-3.5 border-2 border-cream group-hover:bg-accent-hover transition-colors">
          <Plus className="w-5 h-5" strokeWidth={2.5} />
        </span>
        <span className="text-[11px] font-semibold text-accent mt-0.5">New post</span>
      </button>

      {/* 4. Notifications */}
      <NavLink to="/notifications" className={navItemClass}>
        <div className="relative">
          <Bell className="w-5 h-5 mb-0.5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1.5 bg-accent text-white text-[10px] font-bold px-1 rounded-full min-w-[15px] h-[15px] flex items-center justify-center leading-none">
              {unreadCount}
            </span>
          )}
        </div>
        <span>Notifications</span>
      </NavLink>

      {/* 5. Profile */}
      <NavLink to={user?.username ? `/u/${user.username}` : '/profile'} className={navItemClass}>
        <User className="w-5 h-5 mb-0.5" />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}

export default BottomNav;
