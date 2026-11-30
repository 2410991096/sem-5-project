import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Hash } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { usePostsStore } from '@/store/usePostsStore';
import { useNotificationStore } from '@/store/notificationStore';
import { getSuggestedUsers, getTrendingHashtags } from '@/lib/api';
import { BRAND } from '@/config/brand';

export function RightRail({ className = '' }) {
  const { toggleFollow, setSelectedTag, posts: feedPosts } = usePostsStore();
  const { notifications, fetchNotifications } = useNotificationStore();

  const [suggestions, setSuggestions] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);

  useEffect(() => {
    let isMounted = true;

    getSuggestedUsers()
      .then((users) => {
        if (isMounted) {
          setSuggestions(users || []);
          setLoadingSuggestions(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoadingSuggestions(false);
      });

    getTrendingHashtags()
      .then((tags) => {
        if (isMounted) {
          setTrendingTags(tags || []);
          setLoadingTags(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoadingTags(false);
      });

    fetchNotifications?.();

    return () => {
      isMounted = false;
    };
  }, [fetchNotifications]);

  const handleFollowClick = async (user) => {
    const target = user.username || user.name || user.id;
    // Optimistic toggle
    setSuggestions((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, isFollowing: !u.isFollowing } : u))
    );
    const res = await toggleFollow(target);
    if (res && typeof res.isFollowing === 'boolean') {
      setSuggestions((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isFollowing: res.isFollowing } : u))
      );
    }
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* 1. "Suggested for you" Card */}
      <Card className="p-4 sm:p-5 bg-card border border-line rounded-card shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-ink">Suggested for you</h2>
          <Link
            to="/explore"
            className="text-xs font-medium text-accent hover:underline flex items-center gap-1 group"
          >
            <span>See all</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {loadingSuggestions ? (
            <div className="py-4 text-center text-xs text-muted">Finding creators...</div>
          ) : suggestions.length === 0 ? (
            <div className="py-3 text-center text-xs text-muted">
              No new suggestions right now.
            </div>
          ) : (
            suggestions.slice(0, 3).map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-3">
                <Link to={`/u/${user.username || user.name}`} className="flex items-center gap-2.5 min-w-0 group">
                  <Avatar src={user.avatar} name={user.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate group-hover:text-accent transition-colors">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-muted truncate">{user.handle || `@${user.username}`}</p>
                  </div>
                </Link>

                <Button
                  variant={user.isFollowing ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => handleFollowClick(user)}
                  className={`text-xs px-3.5 py-1.5 h-7 rounded-button font-medium shrink-0 transition-all ${
                    user.isFollowing
                      ? 'bg-line/60 hover:bg-line text-ink'
                      : 'bg-accent hover:bg-accent-hover text-white'
                  }`}
                >
                  {user.isFollowing ? 'Following' : 'Follow'}
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* 2. "Trending today" Card */}
      <Card className="p-4 sm:p-5 bg-card border border-line rounded-card shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-ink">Trending today</h2>
          <Link
            to="/explore"
            className="text-xs font-medium text-accent hover:underline flex items-center gap-1 group"
          >
            <span>See all</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {loadingTags ? (
            <div className="py-4 text-center text-xs text-muted">Loading trends...</div>
          ) : trendingTags.length === 0 ? (
            <div className="py-3 text-center text-xs text-muted">
              Share posts with #hashtags to see trending topics!
            </div>
          ) : (
            trendingTags.slice(0, 5).map((trend) => (
              <Link
                key={trend.id || trend.tag}
                to={`/explore?q=${encodeURIComponent(trend.tag)}`}
                onClick={() => setSelectedTag(trend.tag)}
                className="flex items-center justify-between group p-1 -mx-1 rounded-lg hover:bg-cream/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {trend.image ? (
                    <img
                      src={trend.image}
                      alt={trend.tag}
                      className="w-10 h-10 rounded-lg object-cover border border-line shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-cream border border-line flex items-center justify-center text-accent shrink-0">
                      <Hash className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink group-hover:text-accent transition-colors truncate">
                      {trend.tag}
                    </p>
                    <p className="text-[11px] text-muted">{trend.count}</p>
                  </div>
                </div>

                <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink shrink-0 transition-colors" />
              </Link>
            ))
          )}
        </div>
      </Card>

      {/* 3. "Recently active" Card */}
      <Card className="p-4 sm:p-5 bg-card border border-line rounded-card shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-ink">Recently active</h2>
          <Link
            to="/notifications"
            className="text-xs font-medium text-accent hover:underline flex items-center gap-1 group"
          >
            <span>See all</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {notifications && notifications.length > 0 ? (
            notifications.slice(0, 3).map((activity) => (
              <div key={activity.id} className="flex items-center justify-between gap-2.5">
                <Link to={`/u/${activity.user}`} className="flex items-center gap-2.5 min-w-0 group">
                  <Avatar src={activity.avatar} name={activity.user} size="sm" />
                  <div className="min-w-0 text-xs">
                    <p className="text-ink truncate leading-tight">
                      <span className="font-semibold group-hover:text-accent transition-colors">{activity.user}</span>{' '}
                      <span className="text-muted">{activity.action}</span>
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">{activity.time}</p>
                  </div>
                </Link>

                {activity.postThumb && (
                  <Link to={activity.postId ? `/post/${activity.postId}` : '#'} className="shrink-0">
                    <img
                      src={activity.postThumb}
                      alt="Post thumbnail"
                      className="w-9 h-9 rounded-md object-cover border border-line shrink-0 hover:opacity-90 transition-opacity"
                    />
                  </Link>
                )}
              </div>
            ))
          ) : feedPosts && feedPosts.length > 0 ? (
            feedPosts.slice(0, 3).map((post) => (
              <div key={post.id} className="flex items-center justify-between gap-2.5">
                <Link to={`/u/${post.author?.username || post.author?.name}`} className="flex items-center gap-2.5 min-w-0 group">
                  <Avatar src={post.author?.avatar} name={post.author?.name} size="sm" />
                  <div className="min-w-0 text-xs">
                    <p className="text-ink truncate leading-tight">
                      <span className="font-semibold group-hover:text-accent transition-colors">{post.author?.name}</span>{' '}
                      <span className="text-muted">shared a moment</span>
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">{post.timestamp}</p>
                  </div>
                </Link>

                {post.images && post.images.length > 0 && (
                  <Link to={`/post/${post.id}`} className="shrink-0">
                    <img
                      src={post.images[0]}
                      alt="Post thumbnail"
                      className="w-9 h-9 rounded-md object-cover border border-line shrink-0 hover:opacity-90 transition-opacity"
                    />
                  </Link>
                )}
              </div>
            ))
          ) : (
            <div className="py-3 text-center text-xs text-muted">
              Recent interactions and moments will appear here.
            </div>
          )}
        </div>
      </Card>

      {/* Subtle Right Rail Footer */}
      <div className="px-2 pt-1 text-[11px] text-muted space-y-1">
        <p className="font-medium text-ink/70">
          {BRAND.name} · {BRAND.tagline}
        </p>
        <p>© {new Date().getFullYear()} {BRAND.name}, Inc. All rights reserved.</p>
      </div>
    </div>
  );
}

export default RightRail;
