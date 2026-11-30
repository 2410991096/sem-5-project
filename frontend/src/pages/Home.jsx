import React, { useState, useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { PostCard } from '@/components/feed/PostCard';
import { PostSkeleton } from '@/components/ui/Skeleton';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import { getFeed } from '@/lib/api';
import { usePostsStore } from '@/store/usePostsStore';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Sparkles, CheckCircle2, Plus } from 'lucide-react';

export function Home() {
  const {
    searchQuery,
    setSearchQuery,
    selectedTag,
    setSelectedTag,
    posts: userCreatedPosts,
    setFeedPosts,
    toggleLike,
    addComment,
  } = usePostsStore();

  const { openCreatePostModal } = useUIStore();
  const { user } = useAuthStore();

  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Setup intersection observer for smooth infinite scroll
  const { ref, inView } = useInView({
    threshold: 0,
    rootMargin: '400px', // Pre-fetch 400px before user hits bottom
  });

  // Initial load: first 4 posts via getFeed(0, 4)
  useEffect(() => {
    let isMounted = true;

    async function loadInitialFeed() {
      setIsLoading(true);
      try {
        const response = await getFeed(0, 4);
        if (isMounted) {
          setPosts(response.posts);
          setCursor(response.nextCursor);
          setHasMore(response.hasMore);
          if (response.posts && response.posts.length > 0) {
            setFeedPosts(response.posts);
          }
        }
      } catch (err) {
        console.error('Failed to load feed:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadInitialFeed();

    return () => {
      isMounted = false;
    };
  }, [setFeedPosts]);

  // Fetch next batch of 4 posts when inView triggers
  const loadMorePosts = useCallback(async () => {
    if (isLoadingMore || !hasMore || cursor === null) return;

    setIsLoadingMore(true);
    try {
      const response = await getFeed(cursor, 4);
      setPosts((prev) => [...prev, ...response.posts]);
      setCursor(response.nextCursor);
      setHasMore(response.hasMore);
      if (response.posts && response.posts.length > 0) {
        setFeedPosts(response.posts);
      }
    } catch (err) {
      console.error('Failed to load more posts:', err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [cursor, hasMore, isLoadingMore, setFeedPosts]);

  useEffect(() => {
    if (inView && hasMore && !isLoading && !isLoadingMore) {
      loadMorePosts();
    }
  }, [inView, hasMore, isLoading, isLoadingMore, loadMorePosts]);

  // Combine newly user-created posts (from "+ New post" modal) at the top
  const newCreatedPosts = userCreatedPosts.filter(
    (up) =>
      !posts.some((p) => String(p.id) === String(up.id)) &&
      !/^post-[1-9]\d?$/.test(String(up.id))
  );
  const allCurrentPosts = [...newCreatedPosts, ...posts];

  // Filtering based on search query or selected tag
  const filteredPosts = allCurrentPosts.filter((post) => {
    if (selectedTag) {
      const matchTag = post.content?.toLowerCase().includes(selectedTag.toLowerCase());
      if (!matchTag) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchContent = post.content?.toLowerCase().includes(q);
      const matchAuthor =
        post.author?.name?.toLowerCase().includes(q) ||
        post.author?.username?.toLowerCase().includes(q);
      const matchLocation = post.location?.toLowerCase().includes(q);
      return matchContent || matchAuthor || matchLocation;
    }
    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag(null);
  };

  const hasActiveFilter = Boolean(searchQuery || selectedTag);

  return (
    <div className="space-y-5">
      {/* Active Filter Bar */}
      {hasActiveFilter && (
        <div className="flex items-center justify-between bg-card border border-line rounded-card px-4 py-3 shadow-subtle animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Filtered by:</span>
            {selectedTag && (
              <Chip variant="default" active size="sm" onRemove={() => setSelectedTag(null)}>
                {selectedTag}
              </Chip>
            )}
            {searchQuery && (
              <Chip variant="subtle" size="sm" onRemove={() => setSearchQuery('')}>
                "{searchQuery}"
              </Chip>
            )}
          </div>
          <button
            onClick={clearFilters}
            className="text-xs text-accent font-medium hover:underline flex items-center gap-1"
          >
            <span>Reset filters</span>
          </button>
        </div>
      )}

      {/* Initial Loading Skeletons */}
      {isLoading ? (
        <div className="space-y-5">
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : filteredPosts.length === 0 ? (
        /* Empty State */
        <div className="bg-card border border-line rounded-card p-12 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-accent mx-auto" />
          <h3 className="text-base font-semibold text-ink">
            {hasActiveFilter ? 'No ripples found' : 'No posts yet'}
          </h3>
          <p className="text-xs text-muted max-w-sm mx-auto leading-relaxed">
            {hasActiveFilter
              ? "We couldn't find any posts matching your current filters. Clear your filters or explore other topics!"
              : 'Be the first to share a moment on Ripple! Click below to create a post.'}
          </p>
          {hasActiveFilter ? (
            <button
              onClick={clearFilters}
              className="text-xs text-accent font-medium hover:underline inline-block mt-2"
            >
              Clear all filters
            </button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={openCreatePostModal}
              leftIcon={<Plus className="w-4 h-4" />}
              className="mt-3 text-xs mx-auto"
            >
              Create post
            </Button>
          )}
        </div>
      ) : (
        /* Posts Feed List */
        <div className="space-y-5">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={async (postId, nextLiked) => {
                const sId = String(postId);
                // Optimistic UI update: sync both likes and likesCount
                setPosts((prev) =>
                  prev.map((p) => {
                    if (String(p.id) === sId) {
                      const currentCount = p.likesCount ?? (typeof p.likes === 'number' ? p.likes : 0);
                      const targetLiked = nextLiked !== undefined ? nextLiked : !p.isLiked;
                      const newCount = targetLiked ? currentCount + 1 : Math.max(0, currentCount - 1);
                      return {
                        ...p,
                        isLiked: targetLiked,
                        likes: newCount,
                        likesCount: newCount,
                      };
                    }
                    return p;
                  })
                );

                // Await MongoDB backend update
                const result = await toggleLike(postId);
                if (result && typeof result.likesCount === 'number') {
                  setPosts((prev) =>
                    prev.map((p) => {
                      if (String(p.id) === sId) {
                        return {
                          ...p,
                          isLiked: result.isLiked,
                          likes: result.likesCount,
                          likesCount: result.likesCount,
                          likesList: result.likes || p.likesList,
                        };
                      }
                      return p;
                    })
                  );
                }
              }}
              onComment={(postId, commentText) => {
                addComment(postId, commentText, user);
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === postId
                      ? {
                          ...p,
                          commentsCount: (p.commentsCount || 0) + 1,
                        }
                      : p
                  )
                );
              }}
            />
          ))}

          {/* Infinite Scroll Trigger Sentinel & Loading Skeletons */}
          {hasMore && !hasActiveFilter && (
            <div ref={ref} className="pt-2 space-y-5">
              {isLoadingMore ? (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              ) : (
                <div className="flex items-center justify-center py-6">
                  <div className="w-5 h-5 border-2 border-line border-t-accent rounded-full animate-spin" />
                </div>
              )}
            </div>
          )}

          {/* End of Feed Indicator (only shown if a filter has limited results) */}
          {!hasMore && !hasActiveFilter && posts.length > 0 && (
            <div className="py-8 text-center text-xs text-muted flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent" />
              <span>You're all caught up with the latest ripples ✨</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Home;
