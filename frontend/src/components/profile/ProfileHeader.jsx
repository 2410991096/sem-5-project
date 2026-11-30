import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal, Flag, Ban } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/store/toastStore';

export function ProfileHeader({
  user,
  isOwnProfile,
  followState = 'Follow',
  onToggleFollow,
  onMessage,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleReport = () => {
    setMenuOpen(false);
    useToastStore.getState().showRippleToast(
      'Ripple Support',
      '',
      `Report submitted for @${user.username}. Our safety team is reviewing it.`
    );
  };

  const handleBlock = () => {
    setMenuOpen(false);
    useToastStore.getState().showRippleToast(
      'Ripple',
      '',
      `You have blocked @${user.username}.`
    );
  };

  return (
    <Card className="p-5 sm:p-6 bg-card border border-line rounded-card shadow-card">
      <div className="flex items-start gap-4 sm:gap-6">
        {/* 1. 70px Avatar */}
        <div
          className={`w-[70px] h-[70px] rounded-full flex items-center justify-center text-white font-bold text-2xl shrink-0 select-none overflow-hidden shadow-xs ${
            user.avatarColor || 'bg-accent'
          }`}
        >
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span>{user.initials || user.name?.charAt(0).toUpperCase()}</span>
          )}
        </div>

        {/* 2. Right Info Section */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {/* Top row: username, Follow/Message or Edit profile, three-dots menu */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="text-lg sm:text-xl font-bold text-ink truncate mr-1">
              {user.username || user.name}
            </h1>

            {isOwnProfile ? (
              <Link to="/settings">
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-card hover:bg-cream border border-line text-ink text-xs px-3.5 py-1.5 h-8 rounded-button font-medium"
                >
                  Edit profile
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                {/* Follow button toggles Follow / Requested / Following */}
                <Button
                  variant={followState === 'Follow' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={onToggleFollow}
                  className={`text-xs px-4 py-1.5 h-8 rounded-button font-semibold shrink-0 transition-all ${
                    followState === 'Follow'
                      ? 'bg-accent hover:bg-accent-hover text-white shadow-xs'
                      : 'bg-line/60 hover:bg-line text-ink border border-line'
                  }`}
                >
                  {followState}
                </Button>

                {/* Message button (ghost) */}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onMessage}
                  className="bg-card hover:bg-cream border border-line text-ink text-xs px-3.5 py-1.5 h-8 rounded-button font-medium shrink-0"
                >
                  Message
                </Button>

                {/* Three-dots menu with Report and Block */}
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="p-1.5 rounded-button text-muted hover:text-ink hover:bg-cream transition-colors cursor-pointer"
                    aria-label="More options"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-44 bg-card border border-line rounded-lg shadow-card z-20 py-1 text-xs divide-y divide-line/60 animate-in fade-in duration-150">
                      <button
                        type="button"
                        onClick={handleReport}
                        className="w-full text-left px-3.5 py-2.5 text-ink hover:bg-cream flex items-center gap-2 font-medium transition-colors cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5 text-muted" />
                        <span>Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBlock}
                        className="w-full text-left px-3.5 py-2.5 text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium transition-colors cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5 text-rose-600" />
                        <span>Block @{user.username}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Row 2: Counts for posts, followers, following */}
          <div className="flex items-center gap-5 sm:gap-6 text-xs sm:text-sm">
            <div>
              <span className="font-bold text-ink mr-1">{user.stats?.posts ?? 0}</span>
              <span className="text-muted">posts</span>
            </div>
            <div>
              <span className="font-bold text-ink mr-1">{user.stats?.followers ?? 0}</span>
              <span className="text-muted">followers</span>
            </div>
            <div>
              <span className="font-bold text-ink mr-1">{user.stats?.following ?? 0}</span>
              <span className="text-muted">following</span>
            </div>
          </div>

          {/* Row 3: Display name, location and bio below */}
          <div className="pt-0.5 text-xs sm:text-sm space-y-0.5">
            <p className="font-semibold text-ink">
              {user.name}
              {user.location && (
                <span className="font-normal text-muted"> · {user.location}</span>
              )}
            </p>
            {user.bio && (
              <p className="text-ink/85 leading-relaxed max-w-lg">{user.bio}</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ProfileHeader;