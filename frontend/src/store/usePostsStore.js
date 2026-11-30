import { create } from 'zustand';
import { useNotificationsStore } from '@/store/useNotificationsStore';
import { useToastStore } from '@/store/toastStore';
import { useAuthStore, getAuthToken } from '@/store/useAuthStore';

// Ensure no stale posts linger in localStorage; all post data is sourced strictly from MongoDB
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('ripple_user_posts');
  } catch {}
}

export const usePostsStore = create((set, get) => ({
  posts: [],
  suggestions: [],
  trendingTags: [],
  followingIds: [],
  searchQuery: '',
  selectedTag: null,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedTag: (tag) => set({ selectedTag: tag }),

  setFeedPosts: (serverPosts) => {
    if (!Array.isArray(serverPosts)) return;
    set((state) => {
      const normalizedServer = serverPosts.map((p) => {
        const id = p.id || p._id;
        const likes = p.likesCount ?? (Array.isArray(p.likes) ? p.likes.length : (p.likes || 0));
        const commentsCount = p.commentsCount ?? (Array.isArray(p.comments) ? p.comments.length : (p.comments || 0));
        return {
          ...p,
          id: String(id),
          likes,
          likesCount: likes,
          commentsCount,
          author: {
            ...p.author,
            avatar: p.author?.avatarUrl || p.author?.avatar || '',
          },
        };
      });

      const serverMap = new Map(normalizedServer.map((p) => [String(p.id), p]));
      // Keep any optimistic posts not yet returned by server
      const optimisticPosts = state.posts.filter(
        (p) => !serverMap.has(String(p.id)) && String(p.id).startsWith('post-')
      );
      return { posts: [...optimisticPosts, ...normalizedServer] };
    });
  },

  toggleLike: async (postId) => {
    const sPostId = String(postId);
    let optimisticResult = null;

    set((state) => ({
      posts: state.posts.map((post) => {
        if (String(post.id) === sPostId) {
          const isLiked = !post.isLiked;
          const currentLikes = post.likesCount ?? (Array.isArray(post.likes) ? post.likes.length : (post.likes || 0));
          const newLikes = isLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1);
          optimisticResult = { isLiked, likesCount: newLikes };
          return {
            ...post,
            isLiked,
            likes: newLikes,
            likesCount: newLikes,
          };
        }
        return post;
      }),
    }));

    const token = getAuthToken();
    if (token && postId && !sPostId.startsWith('post-')) {
      try {
        const res = await fetch(`/api/posts/${postId}/like`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          set((state) => ({
            posts: state.posts.map((p) =>
              String(p.id) === sPostId
                ? {
                    ...p,
                    likes: data.likesCount,
                    likesCount: data.likesCount,
                    isLiked: data.isLiked,
                    likesList: data.likes || p.likesList,
                  }
                : p
            ),
          }));
          return data;
        }
      } catch (err) {
        console.warn('Failed to persist like to backend:', err);
      }
    }
    return optimisticResult;
  },

  toggleSave: (postId) => {
    const sPostId = String(postId);
    set((state) => ({
      posts: state.posts.map((post) => {
        if (String(post.id) === sPostId) {
          return {
            ...post,
            isSaved: !post.isSaved,
          };
        }
        return post;
      }),
    }));
  },

  addComment: async (postId, commentText, author, parentId = null) => {
    if (!commentText || !commentText.trim()) return;

    const sPostId = String(postId);
    const trimmedText = commentText.trim();
    const optimisticComment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      author: {
        name: author?.name || author?.username || 'User',
        username: author?.username || author?.name || 'user',
        avatar: author?.avatar || author?.avatarUrl || '',
        initial: author?.initial || (author?.name ? author.name.charAt(0).toUpperCase() : 'U'),
        avatarColor: author?.avatarColor || 'bg-ink',
      },
      text: trimmedText,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
      replies: [],
    };

    set((state) => ({
      posts: state.posts.map((post) => {
        if (String(post.id) === sPostId) {
          let updatedComments = [...(post.comments || [])];
          if (parentId) {
            updatedComments = updatedComments.map((c) => {
              if (String(c.id) === String(parentId)) {
                return {
                  ...c,
                  replies: [...(c.replies || []), optimisticComment],
                };
              }
              return c;
            });
          } else {
            updatedComments = [optimisticComment, ...updatedComments];
          }

          const currentCount = post.commentsCount ?? (Array.isArray(post.comments) ? post.comments.length : (post.comments || 0));
          const newCount = currentCount + 1;

          return {
            ...post,
            commentsCount: newCount,
            comments: updatedComments,
          };
        }
        return post;
      }),
    }));

    const token = getAuthToken();
    if (token && postId) {
      try {
        const res = await fetch(`/api/posts/${postId}/comments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: trimmedText }),
        });
        if (res.ok) {
          const data = await res.json();
          set((state) => ({
            posts: state.posts.map((post) => {
              if (String(post.id) === sPostId) {
                return {
                  ...post,
                  commentsCount: data.commentsCount,
                };
              }
              return post;
            }),
          }));
        }
      } catch (err) {
        console.warn('Failed to persist comment to backend:', err);
      }
    }

    return optimisticComment;
  },

  toggleCommentLike: (postId, commentId) => {
    set((state) => ({
      posts: state.posts.map((post) => {
        if (post.id === postId) {
          const updatedComments = (post.comments || []).map((c) => {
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
          });
          return { ...post, comments: updatedComments };
        }
        return post;
      }),
    }));
  },

  addPost: async ({ content = '', location = '', images = [], author }) => {
    const token = getAuthToken();
    let serverPost = null;

    if (token) {
      try {
        const res = await fetch('/api/posts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content,
            images,
            location,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          serverPost = data.post;
        }
      } catch (err) {
        console.warn('Backend post creation failed, using optimistic state:', err);
      }
    }

    const hasImages = Array.isArray(images) && images.length > 0;
    const newPost = {
      id: serverPost?.id || `post-${Date.now()}`,
      author: {
        id: author.id || serverPost?.author?.id,
        name: author.name,
        username: author.username,
        avatar: author.avatar || '',
      },
      location: location || 'Everywhere',
      timestamp: 'Just now',
      content: content || '',
      images: images || [],
      likes: 0,
      commentsCount: 0,
      isLiked: false,
      isSaved: false,
      comments: [],
      variant: !hasImages ? 'text-only' : images.length > 1 ? 'carousel' : 'single',
    };

    set((state) => ({
      posts: [newPost, ...state.posts],
    }));

    // Increment author's post count in authStore so profile reflects immediately
    try {
      const authUser = useAuthStore.getState().user;
      if (authUser) {
        useAuthStore.getState().updateProfile({
          postCount: (authUser.postCount ?? 0) + 1,
          stats: {
            ...(authUser.stats || {}),
            posts: (authUser.stats?.posts ?? 0) + 1,
          },
        });
      }
    } catch {}

    // Trigger toast notification
    useToastStore.getState().showRippleToast(
      author.name,
      author.avatar,
      content ? (content.length > 40 ? content.slice(0, 40) + '...' : content) : 'Shared a new photo'
    );

    return newPost;
  },

  toggleFollow: async (usernameOrId) => {
    if (!usernameOrId) return;
    const cleanUsername = String(usernameOrId).replace(/^@/, '');

    const token = getAuthToken();
    if (token) {
      try {
        const res = await fetch(`/api/users/${encodeURIComponent(cleanUsername)}/follow`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          set((state) => {
            const nextFollowingIds = data.isFollowing
              ? [...new Set([...state.followingIds, cleanUsername])]
              : state.followingIds.filter((id) => id !== cleanUsername);

            return {
              followingIds: nextFollowingIds,
              suggestions: state.suggestions.map((user) => {
                if (user.id === cleanUsername || user.username === cleanUsername || user.name === cleanUsername) {
                  return {
                    ...user,
                    isFollowing: data.isFollowing,
                  };
                }
                return user;
              }),
            };
          });
          return data;
        }
      } catch (err) {
        console.warn('Failed to toggle follow on backend:', err);
      }
    }

    set((state) => {
      const isCurrentlyFollowing =
        state.followingIds.includes(cleanUsername) ||
        state.suggestions.some((u) => (u.id === cleanUsername || u.name === cleanUsername) && u.isFollowing);

      const nextFollowingState = !isCurrentlyFollowing;
      const nextFollowingIds = nextFollowingState
        ? [...new Set([...state.followingIds, cleanUsername])]
        : state.followingIds.filter((id) => id !== cleanUsername);

      return {
        followingIds: nextFollowingIds,
        suggestions: state.suggestions.map((user) => {
          if (user.id === cleanUsername || user.name === cleanUsername) {
            return {
              ...user,
              isFollowing: nextFollowingState,
            };
          }
          return user;
        }),
      };
    });
  },

  getPostById: (id) => {
    return get().posts.find((p) => String(p.id) === String(id));
  },

  getSavedPosts: () => {
    return get().posts.filter((p) => p.isSaved);
  },
}));

export default usePostsStore;
