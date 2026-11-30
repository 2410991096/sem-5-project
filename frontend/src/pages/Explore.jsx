import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  X,
  Heart,
  MessageCircle,
  Layers,
  ArrowUpRight,
  Users as UsersIcon,
  Hash as HashIcon,
  Image as ImageIcon,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePostsStore } from '@/store/usePostsStore';
import { useDebounce } from '@/hooks/useDebounce';
import {
  getExplorePosts,
  getExploreUsers,
  getExploreHashtags,
  getTrendingHashtags,
} from '@/lib/api';
import { formatCount } from '@/lib/utils';
import { BRAND } from '@/config/brand';

const TABS = ['Users', 'Posts', 'Hashtags'];

/**
 * Returns Tailwind grid spanning classes based on tile dimension
 */
function getTileSpanClass(tileSize) {
  switch (tileSize) {
    case '2x2':
      return 'col-span-2 row-span-2';
    case '1x2':
      return 'col-span-1 row-span-2';
    case '1x1':
    default:
      return 'col-span-1 row-span-1';
  }
}

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [activeTab, setActiveTab] = useState('Posts');
  const [trendingTags, setTrendingTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(urlQuery.startsWith('#') ? urlQuery : null);

  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [hashtags, setHashtags] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const { followingIds = [], toggleFollow } = usePostsStore();

  // Load trending tags on mount
  useEffect(() => {
    getTrendingHashtags().then((tags) => {
      setTrendingTags(tags || []);
    });
  }, []);

  // Sync state if URL query changes externally (e.g. from navbar search or trending link)
  useEffect(() => {
    if (urlQuery !== searchTerm) {
      setSearchTerm(urlQuery);
      if (urlQuery.startsWith('#')) {
        setSelectedTag(urlQuery);
      }
    }
  }, [urlQuery]);

  // Fetch filtered data whenever debounced query or active tab changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    if (activeTab === 'Posts') {
      getExplorePosts(debouncedSearch).then((data) => {
        if (isMounted) {
          setPosts(data || []);
          setIsLoading(false);
        }
      });
    } else if (activeTab === 'Users') {
      getExploreUsers(debouncedSearch).then((data) => {
        if (isMounted) {
          setUsers(data || []);
          setIsLoading(false);
        }
      });
    } else if (activeTab === 'Hashtags') {
      getExploreHashtags(debouncedSearch).then((data) => {
        if (isMounted) {
          setHashtags(data || []);
          setIsLoading(false);
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, activeTab]);

  // Handle clicking a trending chip
  const handleChipClick = (tag) => {
    if (searchTerm === tag) {
      setSearchTerm('');
      setSelectedTag(null);
      setSearchParams({});
    } else {
      setSearchTerm(tag);
      setSelectedTag(tag);
      setSearchParams({ q: tag });
      if (activeTab !== 'Posts') {
        setActiveTab('Posts');
      }
    }
  };

  // Handle clearing the search input
  const handleClearSearch = () => {
    setSearchTerm('');
    setSelectedTag(null);
    setSearchParams({});
  };

  // Handle selecting a hashtag row
  const handleHashtagRowClick = (tag) => {
    setSearchTerm(tag);
    setSelectedTag(tag);
    setActiveTab('Posts');
    setSearchParams({ q: tag });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Large rounded search input at the top, full width */}
      <div className="relative w-full">
        <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            const val = e.target.value;
            setSearchTerm(val);
            if (!val) {
              setSelectedTag(null);
              setSearchParams({});
            }
          }}
          placeholder="Search people, posts, #tags..."
          className="w-full bg-card border border-line rounded-full pl-11 sm:pl-12 pr-10 sm:pr-12 py-3 sm:py-3.5 text-sm sm:text-base text-ink placeholder:text-muted focus:outline-none focus:border-accent shadow-subtle transition-all"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute right-3.5 sm:right-4 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1 rounded-full hover:bg-cream transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. Row of orange-outlined hashtag chips (trending), horizontally scrollable on mobile */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
        {trendingTags.map((trend) => {
          const isSelected =
            selectedTag === trend.tag ||
            (debouncedSearch &&
              debouncedSearch.toLowerCase().replace(/^#/, '') ===
                trend.tag.toLowerCase().replace(/^#/, ''));

          return (
            <button
              key={trend.id || trend.tag}
              type="button"
              onClick={() => handleChipClick(trend.tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 border shrink-0 select-none ${
                isSelected
                  ? 'bg-accent text-white border-accent shadow-sm'
                  : 'border-accent text-accent bg-transparent hover:bg-accent/10 active:scale-95'
              }`}
            >
              {trend.tag}
            </button>
          );
        })}
      </div>

      {/* 3. Tabs: Users / Posts / Hashtags with a 2px orange underline on the active tab. Default is Posts */}
      <div className="border-b border-line">
        <div className="flex items-center gap-6 sm:gap-8 text-sm">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-3 relative transition-colors font-medium cursor-pointer ${
                  isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
                }`}
              >
                <span>{tab}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-accent rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Tab Panels */}
      {/* POSTS TAB: 4-column dense grid with mixed tile sizes (some 2x2, some 1x2, most 1x1), 6px gap, 8px radius */}
      {activeTab === 'Posts' && (
        <div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-[6px] grid-flow-dense auto-rows-[140px] sm:auto-rows-[180px]">
              <Skeleton className="col-span-2 row-span-2 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-2 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
              <Skeleton className="col-span-1 row-span-1 rounded-[8px]" />
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-12 text-center bg-card border border-line rounded-card space-y-3">
              <ImageIcon className="w-10 h-10 text-muted mx-auto stroke-1" />
              <h3 className="text-base font-semibold text-ink">No moments found</h3>
              <p className="text-xs text-muted max-w-sm mx-auto">
                We couldn't find any posts matching "{debouncedSearch}". Try a different keyword
                or explore trending tags.
              </p>
              {searchTerm && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleClearSearch}
                  className="mt-2 text-xs"
                >
                  Clear search
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-[6px] grid-flow-dense auto-rows-[140px] sm:auto-rows-[180px]">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/post/${post.id}`}
                  className={`group relative rounded-[8px] overflow-hidden bg-cream/70 border border-line/50 block focus:outline-none focus:ring-2 focus:ring-accent ${getTileSpanClass(
                    post.tileSize
                  )}`}
                >
                  <img
                    src={post.image}
                    alt={post.content || 'Ripple moment'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* Multi-image indicator badge */}
                  {post.isMultiImage && (
                    <div className="absolute top-2.5 right-2.5 p-1 rounded-md bg-black/40 text-white backdrop-blur-xs group-hover:opacity-0 transition-opacity">
                      <Layers className="w-3.5 h-3.5" />
                    </div>
                  )}

                  {/* Hover dark overlay with like and comment counts */}
                  <div className="absolute inset-0 bg-ink/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-4 sm:gap-6 text-white p-2">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold drop-shadow-md">
                      <Heart className="w-4 h-4 fill-white text-white shrink-0" />
                      <span>{formatCount(post.likes, true)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold drop-shadow-md">
                      <MessageCircle className="w-4 h-4 fill-white text-white shrink-0" />
                      <span>{formatCount(post.commentsCount, true)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* USERS TAB: Rows with avatar, name, @handle and a Follow button */}
      {activeTab === 'Users' && (
        <div>
          {isLoading ? (
            <Card className="bg-card border border-line rounded-card divide-y divide-line p-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="flex items-center justify-between p-3.5 gap-3">
                  <div className="flex items-center gap-3">
                    <Skeleton variant="circle" className="w-10 h-10" />
                    <div className="space-y-1.5">
                      <Skeleton variant="text" className="w-24 h-3.5" />
                      <Skeleton variant="text" className="w-16 h-3" />
                    </div>
                  </div>
                  <Skeleton className="w-16 h-7 rounded-button" />
                </div>
              ))}
            </Card>
          ) : users.length === 0 ? (
            <Card className="p-12 text-center bg-card border border-line rounded-card space-y-3">
              <UsersIcon className="w-10 h-10 text-muted mx-auto stroke-1" />
              <h3 className="text-base font-semibold text-ink">No creators found</h3>
              <p className="text-xs text-muted max-w-sm mx-auto">
                No users found matching "{debouncedSearch}". Try searching by another username
                or name.
              </p>
              {searchTerm && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleClearSearch}
                  className="mt-2 text-xs"
                >
                  Clear search
                </Button>
              )}
            </Card>
          ) : (
            <Card className="bg-card border border-line rounded-card overflow-hidden divide-y divide-line shadow-card">
              {users.map((user) => {
                const isFollowing =
                  followingIds.includes(user.id) ||
                  followingIds.includes(user.name) ||
                  Boolean(user.isFollowing);

                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3.5 sm:p-4 hover:bg-cream/40 transition-colors gap-3"
                  >
                    <Link
                      to={`/u/${user.username || user.name}`}
                      className="flex items-center gap-3.5 min-w-0 flex-1 group"
                    >
                      <Avatar src={user.avatar} name={user.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted truncate">{user.handle}</p>
                        {user.bio && (
                          <p className="text-xs text-ink/75 truncate mt-0.5 line-clamp-1">
                            {user.bio}
                          </p>
                        )}
                      </div>
                    </Link>

                    <Button
                      variant={isFollowing ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => toggleFollow(user.id)}
                      className={`text-xs px-4 py-1.5 h-8 rounded-button font-medium shrink-0 transition-all ${
                        isFollowing
                          ? 'bg-line/60 hover:bg-line text-ink'
                          : 'bg-accent hover:bg-accent-hover text-white'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      )}

      {/* HASHTAGS TAB: Rows with thumbnail, #tag and post count */}
      {activeTab === 'Hashtags' && (
        <div>
          {isLoading ? (
            <Card className="bg-card border border-line rounded-card divide-y divide-line p-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="flex items-center justify-between p-3.5 gap-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-12 h-12 rounded-[8px]" />
                    <div className="space-y-1.5">
                      <Skeleton variant="text" className="w-20 h-4" />
                      <Skeleton variant="text" className="w-14 h-3" />
                    </div>
                  </div>
                  <Skeleton className="w-4 h-4 rounded-full" />
                </div>
              ))}
            </Card>
          ) : hashtags.length === 0 ? (
            <Card className="p-12 text-center bg-card border border-line rounded-card space-y-3">
              <HashIcon className="w-10 h-10 text-muted mx-auto stroke-1" />
              <h3 className="text-base font-semibold text-ink">No hashtags found</h3>
              <p className="text-xs text-muted max-w-sm mx-auto">
                No hashtags found matching "{debouncedSearch}". Try exploring #sunset, #chai,
                or #trek.
              </p>
              {searchTerm && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleClearSearch}
                  className="mt-2 text-xs"
                >
                  Clear search
                </Button>
              )}
            </Card>
          ) : (
            <Card className="bg-card border border-line rounded-card overflow-hidden divide-y divide-line shadow-card">
              {hashtags.map((tagItem) => (
                <div
                  key={tagItem.id || tagItem.tag}
                  onClick={() => handleHashtagRowClick(tagItem.tag)}
                  className="flex items-center justify-between p-3.5 sm:p-4 hover:bg-cream/40 transition-colors cursor-pointer group gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={tagItem.image}
                      alt={tagItem.tag}
                      className="w-12 h-12 rounded-[8px] object-cover border border-line shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate">
                        {tagItem.tag}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{tagItem.count}</p>
                    </div>
                  </div>

                  <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink shrink-0 transition-colors" />
                </div>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default Explore;