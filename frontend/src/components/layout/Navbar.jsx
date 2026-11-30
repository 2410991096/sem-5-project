import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Bell, User, Settings, LogOut, LogIn, X } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useAuthStore } from '@/store/useAuthStore';
import { usePostsStore } from '@/store/usePostsStore';
import { useNotificationsStore } from '@/store/useNotificationsStore';

export function Navbar({ onOpenCreatePost }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { searchQuery, setSearchQuery } = usePostsStore();
  const { unreadCount, fetchNotifications } = useNotificationsStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && fetchNotifications) {
      fetchNotifications();
      const interval = setInterval(() => {
        fetchNotifications();
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, fetchNotifications]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-cream border-b border-line transition-all">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Brand Logo & Desktop Nav Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Logo size="md" />

          {/* Desktop Nav Links (Hidden below 768px as requested) */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `relative py-4.5 transition-colors font-medium ${
                  isActive && location.pathname === '/'
                    ? 'text-ink font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent'
                    : 'text-muted hover:text-ink'
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/explore"
              className={({ isActive }) =>
                `relative py-4.5 transition-colors font-medium ${
                  isActive
                    ? 'text-ink font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent'
                    : 'text-muted hover:text-ink'
                }`
              }
            >
              Explore
            </NavLink>

            <NavLink
              to="/notifications"
              className={({ isActive }) =>
                `relative py-4.5 transition-colors font-medium flex items-center gap-1.5 ${
                  isActive
                    ? 'text-ink font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent'
                    : 'text-muted hover:text-ink'
                }`
              }
            >
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-accent text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
              )}
            </NavLink>

            <NavLink
              to={user?.username ? `/u/${user.username}` : '/profile'}
              className={({ isActive }) =>
                `relative py-4.5 transition-colors font-medium ${
                  isActive
                    ? 'text-ink font-semibold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent'
                    : 'text-muted hover:text-ink'
                }`
              }
            >
              Profile
            </NavLink>
          </nav>
        </div>

        {/* Center: Rounded search pill with search icon */}
        <div className="flex-1 max-w-[190px] sm:max-w-xs md:max-w-sm">
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people, posts, #tags..."
                className="w-full bg-card border border-line rounded-search pl-9 pr-7 py-1.5 sm:py-2 text-xs sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:border-accent shadow-subtle transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-muted hover:text-ink"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Orange "+ New post" button and user profile / sign in */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenCreatePost}
            leftIcon={<Plus className="w-4 h-4" strokeWidth={2.5} />}
            className="font-medium px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm shadow-subtle"
          >
            <span className="hidden sm:inline">New post</span>
            <span className="sm:hidden">Post</span>
          </Button>

          {/* Profile Section: Avatar menu when signed in, or "Sign in" option when logged out */}
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="rounded-full focus:outline-none focus:ring-2 focus:ring-accent/30 transition-transform active:scale-95"
                aria-label="User profile menu"
              >
                <Avatar
                  src={user.avatar || user.avatarUrl}
                  name={user.initials || user.name || user.username || 'U'}
                  size="sm"
                  className="w-8 h-8 sm:w-9 sm:h-9 bg-ink text-white font-semibold cursor-pointer border border-line"
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-card border border-line rounded-card shadow-lg py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-line/60">
                    <p className="text-sm font-semibold text-ink truncate">{user.name || user.username}</p>
                    <p className="text-xs text-muted truncate">@{user.username}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      to={`/u/${user.username}`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-cream transition-colors"
                    >
                      <User className="w-4 h-4 text-muted" />
                      <span>View Profile</span>
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-cream transition-colors"
                    >
                      <Settings className="w-4 h-4 text-muted" />
                      <span>Settings</span>
                    </Link>

                    <Link
                      to="/notifications"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-ink hover:bg-cream transition-colors md:hidden"
                    >
                      <div className="flex items-center gap-2.5">
                        <Bell className="w-4 h-4 text-muted" />
                        <span>Notifications</span>
                      </div>
                      {unreadCount > 0 && (
                        <span className="bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  </div>

                  <div className="border-t border-line/60 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-cream transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-muted" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<LogIn className="w-4 h-4 text-accent" />}
                className="font-medium px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm border border-line bg-card hover:bg-cream shadow-subtle text-ink"
              >
                <span>Sign in</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
