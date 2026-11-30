/**
 * Combines CSS class names filtering out falsy values
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Format numbers like 1204 -> 1,204 or 12400 -> 12.4k
 */
export function formatCount(count, compact = false) {
  if (count === undefined || count === null) return '0';
  if (compact && count >= 1000) {
    return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return Number(count).toLocaleString();
}

/**
 * Extract hashtags from text
 */
export function extractHashtags(text) {
  if (!text) return [];
  const matches = text.match(/#\w+/g);
  return matches ? matches : [];
}

/**
 * Format timestamp or date string to short relative time (e.g., "Just now", "2m", "3h", "4d", "1w")
 */
export function formatTimeAgo(dateString) {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString; // If already formatted like '2h'
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}
