import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/useAuthStore';
import { usePostsStore } from '@/store/usePostsStore';

export function CommentsCard({ post, onCommentInputFocus }) {
  const { user: currentUser } = useAuthStore();
  const { addComment } = usePostsStore();

  const [comments, setComments] = useState(post.comments || []);
  const [commentCount, setCommentCount] = useState(post.commentsCount || 0);
  const [commentText, setCommentText] = useState('');
  const [replyingToParentId, setReplyingToParentId] = useState(null);

  const inputRef = useRef(null);
  const commentsEndRef = useRef(null);

  // Sync state if post prop changes
  useEffect(() => {
    setComments(post.comments || []);
    setCommentCount(post.commentsCount || 0);
  }, [post.id, post.comments, post.commentsCount]);

  // Handle clicking "Reply" on a comment or nested reply
  const handleReplyClick = (targetUser, parentId) => {
    const username = targetUser.username || targetUser.name || targetUser;
    setReplyingToParentId(parentId);
    setCommentText(`@${username} `);
    inputRef.current?.focus();
  };

  // Toggle like on a comment or nested reply
  const handleToggleLike = (commentId) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const isLiked = !c.isLiked;
          return {
            ...c,
            isLiked,
            likes: isLiked ? (c.likes || 0) + 1 : Math.max(0, (c.likes || 0) - 1),
          };
        }
        if (c.replies && c.replies.length > 0) {
          const updatedReplies = c.replies.map((r) => {
            if (r.id === commentId) {
              const isLiked = !r.isLiked;
              return {
                ...r,
                isLiked,
                likes: isLiked ? (r.likes || 0) + 1 : Math.max(0, (r.likes || 0) - 1),
              };
            }
            return r;
          });
          return { ...c, replies: updatedReplies };
        }
        return c;
      })
    );
  };

  // Submit new comment or reply
  const handleSubmit = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    const authorObj = {
      name: currentUser?.name || currentUser?.username || 'User',
      username: currentUser?.username || 'user',
      avatar: currentUser?.avatar || currentUser?.avatarUrl || '',
      initial:
        currentUser?.initials ||
        (currentUser?.name || currentUser?.username || 'U').slice(0, 2).toUpperCase(),
      avatarColor: 'bg-ink',
    };

    const newCommentItem = {
      id: `comment-${Date.now()}`,
      author: authorObj,
      text,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
      replies: [],
    };

    // Determine if this is a reply to an existing comment
    let parentId = replyingToParentId;
    if (!parentId && text.startsWith('@')) {
      const mentionedName = text.split(' ')[0].replace(/^@/, '').toLowerCase();
      const matched = comments.find(
        (c) =>
          c.author?.username?.toLowerCase() === mentionedName ||
          c.author?.name?.toLowerCase() === mentionedName
      );
      if (matched) {
        parentId = matched.id;
      }
    }

    if (parentId) {
      // Append as nested reply
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === parentId) {
            return {
              ...c,
              replies: [...(c.replies || []), newCommentItem],
            };
          }
          return c;
        })
      );
    } else {
      // Append as top-level comment
      setComments((prev) => [...prev, newCommentItem]);
    }

    // Optimistically update count
    setCommentCount((prev) => prev + 1);

    // Save to global posts store
    addComment(post.id, text, authorObj, parentId);

    // Reset input
    setCommentText('');
    setReplyingToParentId(null);

    // Smooth scroll down to new comment
    setTimeout(() => {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <Card className="bg-card border border-line rounded-card shadow-card flex flex-col h-[520px] sm:h-[580px] lg:h-[620px] overflow-hidden">
      {/* 1. Header: "Comments · N" */}
      <div className="px-5 py-4 border-b border-line shrink-0">
        <h2 className="font-bold text-base text-ink">
          Comments · {commentCount}
        </h2>
      </div>

      {/* 2. Scrollable Comments List */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-muted">
            <MessageCircle className="w-8 h-8 text-line stroke-1" />
            <p className="text-sm font-medium text-ink">No comments yet</p>
            <p className="text-xs">Be the first to share your thoughts.</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              {/* Top-level Comment Row */}
              <div className="flex items-start justify-between gap-3 group">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {/* User Avatar */}
                  <Link
                    to={`/u/${comment.author?.username || comment.author?.name}`}
                    className="shrink-0 pt-0.5"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0 select-none ${
                        comment.author?.avatarColor || 'bg-ink'
                      }`}
                    >
                      {comment.author?.avatar || comment.author?.avatarUrl ? (
                        <img
                          src={comment.author.avatar || comment.author.avatarUrl}
                          alt={comment.author.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <span>
                          {comment.author?.initial ||
                            comment.author?.name?.charAt(0).toUpperCase() ||
                            'U'}
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Comment Details */}
                  <div className="min-w-0 flex-1 text-xs sm:text-[13px] leading-relaxed">
                    <p className="text-ink">
                      <Link
                        to={`/u/${comment.author?.username || comment.author?.name}`}
                        className="font-bold hover:text-accent transition-colors mr-1.5"
                      >
                        {comment.author?.username || comment.author?.name}
                      </Link>
                      <span>{comment.text}</span>
                    </p>

                    {/* Timestamp & Reply Link */}
                    <div className="flex items-center gap-2 text-[11px] text-muted mt-1">
                      <span>{comment.timestamp}</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => handleReplyClick(comment.author, comment.id)}
                        className="font-medium text-muted hover:text-ink hover:underline cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>

                {/* Small Heart on the Right */}
                <button
                  type="button"
                  onClick={() => handleToggleLike(comment.id)}
                  className="p-1 text-muted hover:text-accent transition-colors shrink-0 cursor-pointer pt-1"
                  aria-label="Like comment"
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                      comment.isLiked ? 'fill-accent text-accent' : ''
                    }`}
                  />
                </button>
              </div>

              {/* 3. One Level of Replies, Indented 26px */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="space-y-2.5 ml-[26px] pt-1">
                  {comment.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="flex items-start justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <Link
                          to={`/u/${reply.author?.username || reply.author?.name}`}
                          className="shrink-0 pt-0.5"
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-white font-semibold text-[11px] shrink-0 select-none ${
                              reply.author?.avatarColor || 'bg-accent'
                            }`}
                          >
                            {reply.author?.avatar || reply.author?.avatarUrl ? (
                              <img
                                src={reply.author.avatar || reply.author.avatarUrl}
                                alt={reply.author.name}
                                className="w-full h-full object-cover rounded-full"
                              />
                            ) : (
                              <span>
                                {reply.author?.initial ||
                                  reply.author?.name?.charAt(0).toUpperCase() ||
                                  'U'}
                              </span>
                            )}
                          </div>
                        </Link>

                        <div className="min-w-0 flex-1 text-xs sm:text-[13px] leading-relaxed">
                          <p className="text-ink">
                            <Link
                              to={`/u/${reply.author?.username || reply.author?.name}`}
                              className="font-bold hover:text-accent transition-colors mr-1.5"
                            >
                              {reply.author?.username || reply.author?.name}
                            </Link>
                            <span>{reply.text}</span>
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-muted mt-1">
                            {reply.timestamp && <span>{reply.timestamp}</span>}
                            {reply.timestamp && <span>·</span>}
                            <button
                              type="button"
                              onClick={() => handleReplyClick(reply.author, comment.id)}
                              className="font-medium text-muted hover:text-ink hover:underline cursor-pointer"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Reply Heart */}
                      <button
                        type="button"
                        onClick={() => handleToggleLike(reply.id)}
                        className="p-1 text-muted hover:text-accent transition-colors shrink-0 cursor-pointer pt-1"
                        aria-label="Like reply"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                            reply.isLiked ? 'fill-accent text-accent' : ''
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={commentsEndRef} />
      </div>

      {/* 4. Pinned Comment Input at the Bottom with an orange "Post" button */}
      <div className="p-3.5 sm:p-4 border-t border-line bg-card shrink-0 flex items-center gap-2.5">
        {/* User initials circle */}
        <div className="w-8 h-8 rounded-full bg-ink text-white font-semibold text-xs flex items-center justify-center shrink-0 select-none shadow-xs">
          <span>{currentUser?.initials || (currentUser?.name || currentUser?.username || 'U').slice(0, 2).toUpperCase()}</span>
        </div>

        {/* Input Pill with orange Post button inside */}
        <form onSubmit={handleSubmit} className="flex-1 relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            className="w-full bg-cream/50 border border-line rounded-full pl-3.5 pr-14 py-2 text-xs sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
          />
          <button
            type="submit"
            disabled={!commentText.trim()}
            className="absolute right-3.5 text-accent font-semibold text-xs hover:text-accent-hover disabled:opacity-40 transition-opacity cursor-pointer disabled:cursor-not-allowed"
          >
            Post
          </button>
        </form>
      </div>
    </Card>
  );
}

export default CommentsCard;