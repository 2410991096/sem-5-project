import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { PostCard } from '@/components/feed/PostCard';
import { CommentsCard } from '@/components/post/CommentsCard';
import { Button } from '@/components/ui/Button';
import { usePostsStore } from '@/store/usePostsStore';
import { getAuthToken } from '@/store/useAuthStore';
import { formatTimeAgo } from '@/lib/utils';

export function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPostById, setFeedPosts } = usePostsStore();

  const storePost = getPostById(id);
  const [post, setPost] = useState(storePost);
  const [loading, setLoading] = useState(!storePost);
  const { toggleLike } = usePostsStore();

  useEffect(() => {
    let isMounted = true;
    const token = getAuthToken();

    fetch(`/api/posts/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted || !data?.post) return;
        const raw = data.post;
        const normalized = {
          ...raw,
          id: String(raw.id || raw._id),
          likes: raw.likesCount ?? (Array.isArray(raw.likes) ? raw.likes.length : 0),
          likesCount: raw.likesCount ?? (Array.isArray(raw.likes) ? raw.likes.length : 0),
          commentsCount: raw.commentsCount ?? (Array.isArray(raw.comments) ? raw.comments.length : 0),
          timestamp: raw.createdAt ? formatTimeAgo(raw.createdAt) : (raw.timestamp || 'Just now'),
          author: {
            ...raw.author,
            avatar: raw.author?.avatarUrl || raw.author?.avatar || '',
          },
          comments: (raw.comments || []).map((c) => ({
            id: c.id || c._id || `comment-${Math.random()}`,
            text: c.text,
            timestamp: c.createdAt ? formatTimeAgo(c.createdAt) : (c.timestamp || 'Just now'),
            author: {
              name: c.author?.name || c.author?.username || 'User',
              username: c.author?.username || 'user',
              avatar: c.author?.avatarUrl || c.author?.avatar || '',
              initial: (c.author?.name || c.author?.username || 'U').charAt(0).toUpperCase(),
            },
          })),
        };
        setPost(normalized);
        setFeedPosts([normalized]);
      })
      .catch((err) => console.warn('Failed to load post detail:', err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, setFeedPosts]);

  if (loading && !post) {
    return (
      <div className="py-20 text-center text-muted">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">Loading post...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-card border border-line rounded-card p-12 text-center space-y-4 shadow-card">
        <Sparkles className="w-10 h-10 text-accent mx-auto" />
        <h2 className="text-xl font-bold text-ink">Post not found</h2>
        <p className="text-xs text-muted max-w-sm mx-auto">
          The post you are looking for might have been removed or does not exist.
        </p>
        <Link to="/">
          <Button variant="primary" size="sm" className="mt-2 text-xs">
            Back to Home Feed
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full">
      {/* Top back navigation button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Two columns: PostCard on the left, Comments card on the right (stacked on mobile) */}
      <div className="w-full flex flex-col lg:flex-row items-start gap-6">
        {/* Left Column: PostCard */}
        <div className="w-full lg:flex-1 min-w-0">
          <PostCard
            post={post}
            hideInlineComments={true}
            onLike={async (postId, nextLiked) => {
              const currentCount = post?.likesCount ?? (typeof post?.likes === 'number' ? post.likes : 0);
              const targetLiked = nextLiked !== undefined ? nextLiked : !post?.isLiked;
              const newCount = targetLiked ? currentCount + 1 : Math.max(0, currentCount - 1);
              setPost((prev) => ({
                ...prev,
                isLiked: targetLiked,
                likes: newCount,
                likesCount: newCount,
              }));

              const result = await toggleLike(postId);
              if (result && typeof result.likesCount === 'number') {
                setPost((prev) => ({
                  ...prev,
                  isLiked: result.isLiked,
                  likes: result.likesCount,
                  likesCount: result.likesCount,
                }));
              }
            }}
          />
        </div>

        {/* Right Column: Comments Card */}
        <div className="w-full lg:w-[420px] shrink-0">
          <CommentsCard post={post} />
        </div>
      </div>
    </div>
  );
}

export default PostDetail;