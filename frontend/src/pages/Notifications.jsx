import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Heart, MessageCircle, UserPlus, AtSign, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useNotifications } from '@/hooks/useNotifications';
import { usePostsStore } from '@/store/usePostsStore';
import { formatTimeAgo } from '@/lib/utils';

const TABS = ['All', 'Mentions', 'Requests'];

export function Notifications() {
  const {
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
    acceptRequest,
    declineRequest,
    toggleFollowBack,
  } = useNotifications();

  const { toggleFollow } = usePostsStore();
  const [activeTab, setActiveTab] = useState('All');

  // Filter notifications according to the active tab
  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'Mentions') {
      return notif.type === 'mention';
    }
    if (activeTab === 'Requests') {
      return notif.type === 'request';
    }
    return true; // 'All'
  });

  // Calculate pending follow requests for the tab badge
  const pendingRequestsCount = notifications.filter(
    (n) => n.type === 'request' && n.requestStatus === 'pending'
  ).length;

  const handleFollowBackClick = (notif) => {
    toggleFollowBack(notif.id);
    toggleFollow(notif.user);
  };

  return (
    <div className="w-full max-w-[470px] mx-auto space-y-4">
      {/* 1. Header: Title "Notifications" with orange "Mark all as read" link on the right */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-xl sm:text-2xl font-bold text-ink">Notifications</h1>
        <button
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className={`text-xs sm:text-sm font-medium transition-colors ${
            unreadCount > 0
              ? 'text-accent hover:underline cursor-pointer'
              : 'text-muted/60 cursor-default'
          }`}
        >
          Mark all as read
        </button>
      </div>

      {/* 2. Tabs: All / Mentions / Requests with a 2px orange underline on active tab */}
      <div className="border-b border-line">
        <div className="flex items-center gap-6 sm:gap-7 text-sm">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-2.5 relative transition-colors font-medium cursor-pointer ${
                  isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
                }`}
              >
                <span>{tab}</span>
                {tab === 'Requests' && pendingRequestsCount > 0 && (
                  <span className="ml-1.5 text-xs text-accent font-semibold">
                    ({pendingRequestsCount})
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-accent rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Notifications List Card */}
      <div className="bg-card border border-line rounded-card overflow-hidden divide-y divide-line shadow-card">
        {filteredNotifications.length === 0 ? (
          <div className="p-12 text-center text-muted text-xs space-y-2">
            <Bell className="w-8 h-8 text-line mx-auto stroke-1" />
            <p className="text-sm font-medium text-ink">No notifications yet</p>
            <p className="text-xs text-muted">
              {activeTab === 'Requests'
                ? 'No pending follow requests.'
                : activeTab === 'Mentions'
                ? 'No one has mentioned you recently.'
                : 'When people like, comment, or follow you, you will see it here.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const isUnread = !notif.isRead;

            return (
              <div
                key={notif.id}
                onClick={() => {
                  if (isUnread) markAsRead(notif.id);
                }}
                className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
                  isUnread ? 'bg-[#FFF4EE]' : 'bg-card hover:bg-cream/40'
                }`}
              >
                {/* Left: Avatar & Text */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Link
                    to={`/u/${notif.user}`}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0"
                  >
                    {notif.avatar ? (
                      <img
                        src={notif.avatar}
                        alt={notif.name || notif.user}
                        className="w-10 h-10 rounded-full object-cover border border-line shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0 select-none shadow-xs ${
                          notif.avatarColor || 'bg-accent'
                        }`}
                      >
                        {notif.initial || (notif.user ? notif.user.charAt(0).toUpperCase() : 'U')}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 text-xs sm:text-[13px] leading-snug">
                    <p className="text-ink truncate">
                      <Link
                        to={`/u/${notif.user}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold hover:text-accent transition-colors"
                      >
                        {notif.user}
                      </Link>{' '}
                      <span className="text-ink/90 font-normal">{notif.action}</span>
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {notif.createdAt ? formatTimeAgo(notif.createdAt) : notif.time}
                    </p>
                  </div>
                </div>

                {/* Right: Action or Thumbnail + Unread Dot */}
                <div className="shrink-0 flex items-center gap-2.5 sm:gap-3">
                  {/* Case 1: Follow requests show Accept (orange) and Decline (ghost) buttons */}
                  {notif.type === 'request' && (
                    <div
                      className="flex items-center gap-1.5 sm:gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {notif.requestStatus === 'accepted' ? (
                        <span className="text-xs font-semibold text-accent px-2.5 py-1 bg-accent/10 rounded-md">
                          Accepted
                        </span>
                      ) : notif.requestStatus === 'declined' ? (
                        <span className="text-xs font-medium text-muted px-2 py-1">
                          Declined
                        </span>
                      ) : (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              acceptRequest(notif.id);
                              if (isUnread) markAsRead(notif.id);
                            }}
                            className="bg-accent hover:bg-accent-hover text-white text-xs px-3.5 py-1.5 h-8 rounded-button font-medium shrink-0"
                          >
                            Accept
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              declineRequest(notif.id);
                              if (isUnread) markAsRead(notif.id);
                            }}
                            className="bg-card hover:bg-cream border border-line text-ink text-xs px-3.5 py-1.5 h-8 rounded-button font-medium shrink-0"
                          >
                            Decline
                          </Button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Case 2: Follow notification with Follow back ghost button */}
                  {notif.type === 'follow' && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          handleFollowBackClick(notif);
                          if (isUnread) markAsRead(notif.id);
                        }}
                        className={`text-xs px-3 py-1.5 h-8 rounded-button font-medium shrink-0 transition-all ${
                          notif.isFollowingBack
                            ? 'bg-line/60 hover:bg-line text-ink'
                            : 'bg-card hover:bg-cream border border-line text-ink'
                        }`}
                      >
                        {notif.isFollowingBack ? 'Following' : 'Follow back'}
                      </Button>
                    </div>
                  )}

                  {/* Case 3: Small square post thumbnail */}
                  {notif.postThumb && (
                    <Link
                      to={notif.postId ? `/post/${notif.postId}` : '#'}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isUnread) markAsRead(notif.id);
                      }}
                      className="shrink-0 group block"
                    >
                      <img
                        src={notif.postThumb}
                        alt="Post thumbnail"
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-[6px] object-cover border border-line group-hover:opacity-90 transition-opacity"
                      />
                    </Link>
                  )}

                  {/* Unread rows have a small orange dot on the right */}
                  {isUnread && (
                    <span
                      className="w-2 h-2 rounded-full bg-accent shrink-0"
                      aria-label="Unread"
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Notifications;