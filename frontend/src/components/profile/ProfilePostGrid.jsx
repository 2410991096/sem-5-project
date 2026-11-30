import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Image as ImageIcon, Quote } from 'lucide-react';
import { formatCount } from '@/lib/utils';

export function ProfilePostGrid({ posts = [], emptyMessage = 'No posts yet.' }) {
  if (posts.length === 0) {
    return (
      <div className="py-16 text-center text-muted text-xs space-y-2 bg-card/60 border border-line rounded-card">
        <ImageIcon className="w-8 h-8 text-line mx-auto stroke-1" />
        <p className="text-sm font-medium text-ink">{emptyMessage}</p>
        <p className="text-xs text-muted">Moments shared will appear here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {posts.map((post) => {
        const hasImage = Boolean(post.image || (post.images && post.images.length > 0));
        const displayImage = post.image || (post.images && post.images[0]);

        return (
          <Link
            key={post.id}
            to={`/post/${post.id}`}
            className="aspect-square rounded-[8px] overflow-hidden relative group bg-cream/70 border border-line/50 block focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {hasImage ? (
              <img
                src={displayImage}
                alt={post.content || 'Profile post'}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-cream p-3 sm:p-4 flex flex-col justify-between border border-line/40 select-none transition-colors group-hover:bg-cream/80">
                <Quote className="w-4 h-4 text-accent/70 shrink-0" />
                <p className="text-xs sm:text-sm text-ink font-medium line-clamp-3 sm:line-clamp-4 leading-snug">
                  {post.content || 'Thought'}
                </p>
                <div className="flex items-center justify-between text-[10px] text-muted font-normal pt-1">
                  <span>Thought</span>
                  <span>{post.timestamp || 'Recent'}</span>
                </div>
              </div>
            )}

            {/* Hover overlay for like and comment counts */}
            <div className="absolute inset-0 bg-ink/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3 sm:gap-5 text-white p-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold drop-shadow-md">
                <Heart className="w-4 h-4 fill-white text-white shrink-0" />
                <span>{formatCount(post.likes ?? 0, true)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold drop-shadow-md">
                <MessageCircle className="w-4 h-4 fill-white text-white shrink-0" />
                <span>{formatCount(post.commentsCount ?? 0, true)}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default ProfilePostGrid;
