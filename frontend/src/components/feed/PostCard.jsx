import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  ChevronRight,
  ChevronLeft,
  Send,
  Check,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { formatCount } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { usePostsStore } from '@/store/usePostsStore';
import { useToastStore } from '@/store/toastStore';

export function PostCard({
  post,
  variant: propVariant,
  onLike,
  onSave,
  onComment,
  onCommentClick,
  hideInlineComments = false,
}) {
  const { user } = useAuthStore();
  const {
    toggleLike: storeToggleLike,
    toggleSave: storeToggleSave,
    addComment: storeAddComment,
    setSelectedTag,
  } = usePostsStore();

  const {
    id,
    author = {},
    location,
    timestamp = 'Just now',
    content = '',
    images = [],
    likes: initialLikes = 0,
    commentsCount: initialCommentsCount = 0,
    isLiked: initialIsLiked = false,
    isSaved: initialIsSaved = false,
    comments: initialComments = [],
  } = post || {};

  // Local state for optimistic updates
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [isHeartScaling, setIsHeartScaling] = useState(false);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);

  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isBookmarkScaling, setIsBookmarkScaling] = useState(false);

  const [comments, setComments] = useState(initialComments);
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  // Keep comments count synced if updated from parent
  React.useEffect(() => {
    if (initialCommentsCount !== undefined) {
      setCommentsCount(initialCommentsCount);
    }
  }, [initialCommentsCount]);

  // Keep likes and isLiked state synced when post updates
  React.useEffect(() => {
    setIsLiked(Boolean(post?.isLiked));
    const count = typeof post?.likesCount === 'number'
      ? post.likesCount
      : (typeof post?.likes === 'number' ? post.likes : 0);
    setLikesCount(count);
  }, [post?.isLiked, post?.likes, post?.likesCount]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);

  const lastTapRef = useRef(0);

  // Determine variant: explicit prop takes precedence, otherwise inferred
  const variant =
    propVariant ||
    post?.variant ||
    (images.length === 0 ? 'text-only' : images.length === 1 ? 'single' : 'multi-image');

  // Handle heart like toggle with scale animation and optimistic count update
  const handleLikeToggle = () => {
    if (!user) {
      useToastStore.getState().showRippleToast('Ripple', '', 'Please sign in to like posts');
      return;
    }

    setIsHeartScaling(true);
    setTimeout(() => setIsHeartScaling(false), 200);

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    if (onLike) {
      onLike(id, nextLiked);
    } else {
      storeToggleLike(id);
    }
  };

  // Handle double-tap on image to like
  const handleImageTap = () => {
    if (!user) {
      useToastStore.getState().showRippleToast('Ripple', '', 'Please sign in to like posts');
      return;
    }

    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      if (!isLiked) {
        setIsLiked(true);
        setLikesCount((prev) => prev + 1);
        if (onLike) onLike(id, true);
        else storeToggleLike(id);
      }
      // Trigger heart pop overlay animation
      setShowHeartOverlay(true);
      setTimeout(() => setShowHeartOverlay(false), 800);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  // Handle bookmark save toggle
  const handleSaveToggle = () => {
    setIsBookmarkScaling(true);
    setTimeout(() => setIsBookmarkScaling(false), 200);

    const nextSaved = !isSaved;
    setIsSaved(nextSaved);

    if (onSave) {
      onSave(id, nextSaved);
    } else {
      storeToggleSave(id);
    }
  };

  // Handle share link copy
  const handleShare = () => {
    const postUrl = `${window.location.origin}/post/${id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(postUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  // Handle comment submit
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    const text = commentInput.trim();
    if (!text) return;

    const newComment = {
      id: `comment-${Date.now()}`,
      author: {
        name: user?.name || user?.username || 'User',
        username: user?.username || 'user',
        avatar: user?.avatar || user?.avatarUrl || '',
      },
      text,
      timestamp: 'Just now',
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentsCount((prev) => prev + 1);
    setCommentInput('');

    if (onComment) {
      onComment(id, text);
    } else {
      storeAddComment(id, text, user);
    }
  };

  // Render text with orange clickable hashtags
  const renderFormattedCaption = (text) => {
    if (!text) return null;
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <Link
            key={index}
            to={`/explore?q=${encodeURIComponent(part)}`}
            onClick={() => setSelectedTag(part)}
            className="text-accent font-medium hover:underline inline-block mx-0.5"
          >
            {part}
          </Link>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Multi-image next arrow advance
  const handleNextMultiImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setActiveImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const handlePrevMultiImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  // Compute displayed 3-image window for multi-image variant
  const getVisibleImages = () => {
    if (images.length <= 3) return images;
    // Window of 3 starting from activeImageIndex
    const visible = [];
    for (let i = 0; i < 3; i++) {
      visible.push(images[(activeImageIndex + i) % images.length]);
    }
    return visible;
  };

  return (
    <Card className="p-4 sm:p-5 transition-shadow hover:shadow-card bg-card border border-line rounded-card overflow-hidden">
      {/* 1. Header: Avatar, bold username, muted location · time, three-dot menu */}
      <div className="flex items-center justify-between mb-3">
        <Link to={`/u/${author.username || author.name}`} className="flex items-center gap-3 group min-w-0">
          <Avatar
            src={author.avatar || author.avatarUrl}
            name={author.name}
            size="md"
            className="border border-line/50"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-ink text-sm sm:text-base group-hover:text-accent transition-colors truncate">
                {author.name}
              </span>
              {location && (
                <span className="text-xs text-muted shrink-0">
                  {location} · {timestamp}
                </span>
              )}
            </div>
          </div>
        </Link>

        <button
          type="button"
          className="text-muted hover:text-ink p-1.5 rounded-full hover:bg-cream transition-colors shrink-0"
          aria-label="Post actions"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Caption: text with orange clickable hashtags */}
      {content && (
        <div className={images && images.length > 0 ? 'mb-3.5' : 'mb-4 py-1'}>
          <p
            className={`text-ink leading-relaxed whitespace-pre-line ${
              images && images.length > 0 ? 'text-sm font-normal' : 'text-sm sm:text-base font-normal'
            }`}
          >
            {renderFormattedCaption(content)}
          </p>
        </div>
      )}

      {/* 3. Media: Supports three variants (single image, text-only, multi-image) */}
      {variant !== 'text-only' && images && images.length > 0 && (
        <div className="mb-4 select-none relative">
          {/* Double-tap heart pop animation overlay */}
          {showHeartOverlay && (
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <Heart className="w-20 h-20 fill-accent text-white drop-shadow-lg animate-ping" />
            </div>
          )}

          {/* Variant A: Single Image (rounded, full width) */}
          {variant === 'single' && (
            <div
              onClick={handleImageTap}
              className="relative rounded-[8px] overflow-hidden bg-cream border border-line cursor-pointer group"
            >
              <img
                src={images[0]}
                alt="Post photo"
                className="w-full h-auto max-h-[460px] object-cover rounded-[8px] transition-transform duration-300 group-hover:scale-[1.01]"
                loading="lazy"
              />
            </div>
          )}

          {/* Variant B: Multi-Image (3 images in a row with next arrow & pagination dots) */}
          {variant === 'multi-image' && (
            <div className="space-y-2.5">
              <div className="relative grid grid-cols-3 gap-2 overflow-hidden rounded-[8px]">
                {getVisibleImages().map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    onClick={handleImageTap}
                    className="relative aspect-square sm:aspect-[4/3] overflow-hidden rounded-[6px] bg-cream border border-line cursor-pointer group"
                  >
                    <img
                      src={imgUrl}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Next Arrow on the rightmost (3rd) image */}
                    {idx === 2 && images.length > 3 && (
                      <button
                        type="button"
                        onClick={handleNextMultiImage}
                        aria-label="Next image"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/95 text-ink shadow-md flex items-center justify-center hover:bg-card hover:scale-110 active:scale-95 transition-all border border-line/60 z-10"
                      >
                        <ChevronRight className="w-4 h-4 text-ink" />
                      </button>
                    )}

                    {/* Prev Arrow on 1st image if scrolled */}
                    {idx === 0 && activeImageIndex > 0 && (
                      <button
                        type="button"
                        onClick={handlePrevMultiImage}
                        aria-label="Previous image"
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/95 text-ink shadow-md flex items-center justify-center hover:bg-card hover:scale-110 active:scale-95 transition-all border border-line/60 z-10"
                      >
                        <ChevronLeft className="w-4 h-4 text-ink" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Carousel Pagination Dots */}
              <div className="flex items-center justify-center gap-1.5 pt-1">
                {images.map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    onClick={() => setActiveImageIndex(dotIdx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      dotIdx === activeImageIndex % images.length
                        ? 'w-4 bg-accent'
                        : 'w-1.5 bg-line hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Action Row: heart + count, comment + count, Share, and Save pushed to the right */}
      <div className="flex items-center justify-between pt-2 border-t border-line/60 text-xs sm:text-sm font-medium text-ink">
        {/* Left Side: Heart, Comment, Share */}
        <div className="flex items-center gap-5 sm:gap-6">
          {/* Heart Like Toggle with scale animation and optimistic count */}
          <button
            type="button"
            onClick={handleLikeToggle}
            className={`flex items-center gap-1.5 transition-colors group select-none ${
              isLiked ? 'text-accent' : 'text-ink hover:text-accent'
            }`}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
          >
            <Heart
              className={`w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-200 ${
                isHeartScaling ? 'scale-125' : 'scale-100'
              } ${isLiked ? 'fill-accent text-accent' : ''}`}
            />
            <span className="font-semibold">{formatCount(likesCount)}</span>
          </button>

          {/* Comment Count / Thread Toggle */}
          <button
            type="button"
            onClick={onCommentClick || (() => setShowComments(!showComments))}
            className="flex items-center gap-1.5 text-ink hover:text-accent transition-colors select-none"
            aria-label="View comments"
          >
            <MessageCircle className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span className="font-semibold">{formatCount(commentsCount)}</span>
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 text-ink hover:text-accent transition-colors select-none"
            aria-label="Share post"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4 text-accent" />
                <span className="text-accent font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Save (Bookmark) pushed to the right with filled bookmark toggle */}
        <button
          type="button"
          onClick={handleSaveToggle}
          className={`flex items-center gap-1.5 transition-colors select-none ml-auto ${
            isSaved ? 'text-accent font-semibold' : 'text-ink hover:text-accent'
          }`}
          aria-label={isSaved ? 'Remove from saved' : 'Save post'}
        >
          <Bookmark
            className={`w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-200 ${
              isBookmarkScaling ? 'scale-125' : 'scale-100'
            } ${isSaved ? 'fill-accent text-accent' : ''}`}
          />
          <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Expandable Comments Section */}
      {!hideInlineComments && showComments && (
        <div className="mt-4 pt-3 border-t border-line space-y-3 animate-in fade-in duration-150">
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {comments.length === 0 ? (
              <p className="text-xs text-muted text-center py-2">No comments yet. Start the conversation!</p>
            ) : (
              comments.map((c) => (
                <div key={c.id || c._id} className="flex items-start gap-2.5 text-xs">
                  <Avatar src={c.author?.avatar || c.author?.avatarUrl} name={c.author?.name} size="xs" />
                  <div className="bg-cream/70 rounded-button px-3 py-2 flex-1 border border-line/60">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-semibold text-ink">{c.author?.name}</span>
                      <span className="text-[10px] text-muted">{c.timestamp}</span>
                    </div>
                    <p className="text-ink">{c.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Comment Input */}
          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 pt-1">
            <Avatar src={user?.avatar || user?.avatarUrl} name={user?.initials || user?.name} size="xs" />
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 bg-cream border border-line rounded-search px-3 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!commentInput.trim()}
              className="h-8 px-3 text-xs"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </div>
      )}
    </Card>
  );
}

export default PostCard;
