import { formatTimeAgo } from '@/lib/utils';
import { useAuthStore, getAuthToken } from '@/store/authStore';

/**
 * Normalizes backend MongoDB post to the shape PostCard expects
 */
function normalizePost(post) {
  const images = Array.isArray(post.images) ? post.images : [];
  const variant =
    images.length === 0 ? 'text-only' : images.length > 1 ? 'multi-image' : 'single';

  const likesList = Array.isArray(post.likes)
    ? post.likes.map((l) => (l?._id || l?.id || l).toString())
    : [];

  const totalLikes = typeof post.likesCount === 'number'
    ? post.likesCount
    : (typeof post.likes === 'number' ? post.likes : likesList.length);

  return {
    id: post.id || post._id,
    author: {
      id: post.author?.id || post.author?._id,
      name: post.author?.name || 'Ripple Creator',
      username: post.author?.username || 'user',
      avatar: post.author?.avatarUrl || post.author?.avatar || '',
    },
    location: post.location || '',
    timestamp: post.createdAt ? formatTimeAgo(post.createdAt) : (post.timestamp || 'Just now'),
    content: post.content || '',
    images,
    likes: totalLikes,
    likesCount: totalLikes,
    commentsCount: post.commentsCount ?? (Array.isArray(post.comments) ? post.comments.length : (post.commentsCount || 0)),
    likesList,
    likesListRaw: post.likes || [],
    isLiked: Boolean(post.isLiked),
    isSaved: Boolean(post.isSaved),
    comments: (post.comments || []).map((c) => ({
      id: c._id || c.id || `comment-${Math.random()}`,
      author: {
        name: c.author?.name || c.author?.username || 'User',
        username: c.author?.username || 'user',
        avatar: c.author?.avatarUrl || c.author?.avatar || '',
      },
      text: c.text || '',
      timestamp: c.createdAt ? formatTimeAgo(c.createdAt) : (c.timestamp || 'Just now'),
    })),
    variant,
  };
}

/**
 * Fetches feed posts from the backend MongoDB API with cursor-based pagination.
 * 
 * @param {number} cursor - The current offset/cursor
 * @param {number} limit - Number of posts per batch (default: 4)
 * @returns {Promise<{ posts: Array, nextCursor: number|null, hasMore: boolean, total: number }>}
 */
export async function getFeed(cursor = 0, limit = 4) {
  const token = getAuthToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`/api/posts?cursor=${cursor}&limit=${limit}`, { headers });
    if (res.ok) {
      const data = await res.json();
      const normalizedPosts = (data.posts || []).map(normalizePost);
      return {
        posts: normalizedPosts,
        nextCursor: data.nextCursor,
        hasMore: data.hasMore,
        total: data.total,
      };
    }
  } catch (err) {
    console.warn('Backend feed fetch failed, falling back to local:', err);
  }

  // Graceful fallback for offline / mock dev
  return {
    posts: [],
    nextCursor: null,
    hasMore: false,
    total: 0,
  };
}

/**
 * Fetches explore posts with tile sizes for dense grid layout directly from the backend API.
 * Supports filtering by keyword or hashtag.
 * 
 * @param {string} query - Search term or hashtag
 * @returns {Promise<Array>}
 */
export async function getExplorePosts(query = '') {
  const token = getAuthToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch('/api/posts?limit=50', { headers });
    if (res.ok) {
      const data = await res.json();
      const cleanQuery = (query || '').trim().toLowerCase().replace(/^#/, '');
      const mapped = (data.posts || []).map((post) => {
        const images = Array.isArray(post.images) ? post.images : [];
        return {
          id: post.id || post._id,
          image: images[0] || '',
          tileSize: images.length > 1 ? '2x2' : '1x1',
          likes: post.likesCount ?? (Array.isArray(post.likes) ? post.likes.length : 0),
          commentsCount: post.commentsCount ?? (Array.isArray(post.comments) ? post.comments.length : 0),
          author: {
            name: post.author?.name || 'Creator',
            username: post.author?.username || 'user',
            avatar: post.author?.avatarUrl || post.author?.avatar || '',
          },
          content: post.content || '',
          location: post.location || '',
          isMultiImage: images.length > 1,
        };
      });

      if (!cleanQuery) return mapped;

      return mapped.filter((item) => {
        const contentMatch = item.content?.toLowerCase().includes(cleanQuery);
        const authorMatch =
          item.author?.name?.toLowerCase().includes(cleanQuery) ||
          item.author?.username?.toLowerCase().includes(cleanQuery);
        const locationMatch = item.location?.toLowerCase().includes(cleanQuery);
        return contentMatch || authorMatch || locationMatch;
      });
    }
  } catch (err) {
    console.warn('Failed to load explore posts:', err);
  }

  return [];
}

/**
 * Fetches explore creators / users matching a query directly from MongoDB.
 * 
 * @param {string} query - Username, handle or bio keyword
 * @returns {Promise<Array>}
 */
export async function getExploreUsers(query = '') {
  const token = getAuthToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const cleanQuery = (query || '').trim().toLowerCase().replace(/^@/, '');
  try {
    const res = await fetch(`/api/users/search?q=${encodeURIComponent(cleanQuery)}`, { headers });
    if (res.ok) {
      const data = await res.json();
      return data.users || [];
    }
  } catch (err) {
    console.warn('Failed to search users:', err);
  }
  return [];
}

/**
 * Fetches explore hashtags matching a query directly from MongoDB.
 * 
 * @param {string} query - Hashtag keyword
 * @returns {Promise<Array>}
 */
export async function getExploreHashtags(query = '') {
  const cleanQuery = (query || '').trim().toLowerCase().replace(/^#/, '');
  const tags = await getTrendingHashtags();
  if (!cleanQuery) {
    return tags;
  }
  return tags.filter((t) => t.tag.toLowerCase().replace(/^#/, '').includes(cleanQuery));
}

/**
 * Fetches suggested users to follow directly from MongoDB
 * 
 * @returns {Promise<Array>}
 */
export async function getSuggestedUsers() {
  const token = getAuthToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch('/api/users/suggested', { headers });
    if (res.ok) {
      const data = await res.json();
      return data.users || [];
    }
  } catch (err) {
    console.warn('Failed to load suggested users:', err);
  }
  return [];
}

/**
 * Fetches trending hashtags list directly from MongoDB
 * 
 * @returns {Promise<Array>}
 */
export async function getTrendingHashtags() {
  try {
    const res = await fetch('/api/posts/trending-tags');
    if (res.ok) {
      const data = await res.json();
      return data.tags || [];
    }
  } catch (err) {
    console.warn('Failed to load trending hashtags:', err);
  }
  return [];
}

export default {
  getFeed,
  getExplorePosts,
  getExploreUsers,
  getExploreHashtags,
  getTrendingHashtags,
  getSuggestedUsers,
};
