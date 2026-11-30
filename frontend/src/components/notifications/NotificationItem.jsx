import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, UserPlus, AtSign, Bell } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';

export function NotificationItem({ notif, onMarkRead }) {
  const getIconForType = (type) => {
    switch (type) {
      case 'like':
        return <Heart className="w-3.5 h-3.5 fill-accent text-accent" />;
      case 'comment':
        return <MessageCircle className="w-3.5 h-3.5 text-accent" />;
      case 'follow':
        return <UserPlus className="w-3.5 h-3.5 text-accent" />;
      case 'mention':
        return <AtSign className="w-3.5 h-3.5 text-accent" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-accent" />;
    }
  };

  return (
    <div
      onClick={() => onMarkRead(notif.id)}
      className={`p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer hover:bg-cream/50 ${
        !notif.isRead ? 'bg-accent-light/30' : 'bg-card'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="relative shrink-0">
          <Avatar src={notif.avatar} name={notif.user} size="md" />
          <span className="absolute -bottom-1 -right-1 p-1 bg-card rounded-full shadow-subtle border border-line">
            {getIconForType(notif.type)}
          </span>
        </div>

        <div className="min-w-0 text-xs sm:text-sm">
          <p className="text-ink leading-snug">
            <Link
              to={`/u/${notif.user}`}
              onClick={(e) => e.stopPropagation()}
              className="font-semibold hover:text-accent transition-colors"
            >
              {notif.user}
            </Link>{' '}
            <span className="text-ink/80">{notif.action}</span>
          </p>
          <p className="text-[11px] text-muted mt-1">{notif.time}</p>
        </div>
      </div>

      <div className="shrink-0 flex items-center gap-3">
        {notif.postThumb ? (
          <img
            src={notif.postThumb}
            alt="Post thumbnail"
            className="w-11 h-11 rounded-button object-cover border border-line"
          />
        ) : notif.type === 'follow' ? (
          <Button variant="primary" size="sm" className="text-xs px-3 h-7">
            Follow back
          </Button>
        ) : null}

        {!notif.isRead && (
          <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
        )}
      </div>
    </div>
  );
}

export default NotificationItem;
