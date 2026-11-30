import Post from '../models/Post.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Create a new post (image, text, or both)
 * POST /api/posts
 */
export const createPost = asyncHandler(async (req, res) => {
  const { content = '', images = [], location = '' } = req.body || {};

  const trimmedContent = typeof content === 'string' ? content.trim() : '';
  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];

  if (!trimmedContent && validImages.length === 0) {
    throw new ApiError(400, 'Post must contain text or at least one image');
  }

  const post = await Post.create({
    author: req.user._id,
    content: trimmedContent,
    images: validImages,
    location: typeof location === 'string' ? location.trim() : '',
  });

  // Increment author's post count
  await User.findByIdAndUpdate(req.user._id, { $inc: { postCount: 1 } });

  const populatedPost = await Post.findById(post._id).populate(
    'author',
    'id name username avatarUrl'
  );

  res.status(201).json({
    post: populatedPost,
  });
});

/**
 * Get trending hashtags from post captions
 * GET /api/posts/trending-tags
 */
export const getTrendingTags = asyncHandler(async (req, res) => {
  const posts = await Post.find({ content: { $regex: /#[a-zA-Z0-9_]+/ } })
    .select('content images createdAt')
    .sort({ createdAt: -1 })
    .limit(100);

  const tagMap = new Map();

  for (const p of posts) {
    const tags = (p.content || '').match(/#[a-zA-Z0-9_]+/g) || [];
    const uniqueTagsInPost = [...new Set(tags.map((t) => t.toLowerCase()))];
    const postThumb = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : '';

    for (const tag of uniqueTagsInPost) {
      if (!tagMap.has(tag)) {
        tagMap.set(tag, {
          tag,
          count: 1,
          image: postThumb,
        });
      } else {
        const existing = tagMap.get(tag);
        existing.count += 1;
        if (!existing.image && postThumb) {
          existing.image = postThumb;
        }
      }
    }
  }

  const sorted = Array.from(tagMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((t, idx) => ({
      id: `trend-${idx + 1}`,
      tag: t.tag,
      count: `${t.count} ${t.count === 1 ? 'post' : 'posts'}`,
      countRaw: t.count,
      image: t.image || '',
    }));

  res.status(200).json({
    tags: sorted,
  });
});

/**
 * Get feed posts with cursor-based pagination
 * GET /api/posts?cursor=0&limit=4
 */
export const getFeedPosts = asyncHandler(async (req, res) => {
  const cursor = parseInt(req.query.cursor, 10) || 0;
  const limit = parseInt(req.query.limit, 10) || 4;

  const total = await Post.countDocuments();
  const rawPosts = await Post.find()
    .sort({ createdAt: -1 })
    .skip(cursor)
    .limit(limit)
    .populate('author', 'id name username avatarUrl')
    .populate('comments.author', 'id name username avatarUrl');

  const userId = req.user?._id?.toString();

  const posts = rawPosts.map((post) => {
    const json = post.toJSON();
    const isLiked = userId
      ? (post.likes || []).some(
          (id) => (id?._id?.toString() || id?.toString() || id) === userId
        )
      : false;
    return {
      ...json,
      isLiked,
    };
  });

  const hasMore = cursor + posts.length < total;
  const nextCursor = hasMore ? cursor + limit : null;

  res.status(200).json({
    posts,
    nextCursor,
    hasMore,
    total,
  });
});

/**
 * Get post by ID
 * GET /api/posts/:id
 */
export const getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id)
    .populate('author', 'id name username avatarUrl')
    .populate('comments.author', 'id name username avatarUrl');

  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const userId = req.user?._id?.toString();
  const json = post.toJSON();
  const isLiked = userId
    ? (post.likes || []).some(
        (likeId) => (likeId?._id?.toString() || likeId?.toString() || likeId) === userId
      )
    : false;

  res.status(200).json({
    post: {
      ...json,
      isLiked,
    },
  });
});

/**
 * Get posts by username
 * GET /api/posts/user/:username
 */
export const getUserPosts = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const targetUser = await User.findOne({
    username: username.toLowerCase().trim(),
  });

  if (!targetUser) {
    throw new ApiError(404, 'User not found');
  }

  const rawPosts = await Post.find({ author: targetUser._id })
    .sort({ createdAt: -1 })
    .populate('author', 'id name username avatarUrl')
    .populate('comments.author', 'id name username avatarUrl');

  const userId = req.user?._id?.toString();
  const posts = rawPosts.map((post) => {
    const json = post.toJSON();
    const isLiked = userId
      ? (post.likes || []).some(
          (likeId) => (likeId?._id?.toString() || likeId?.toString() || likeId) === userId
        )
      : false;
    return {
      ...json,
      isLiked,
    };
  });

  res.status(200).json({
    posts,
  });
});

/**
 * Toggle like on a post
 * POST /api/posts/:id/like
 */
export const toggleLikePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const post = await Post.findById(id);

  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const userId = req.user._id;
  const userIdStr = userId.toString();

  const isLiked = (post.likes || []).some(
    (likeId) => (likeId?._id?.toString() || likeId?.toString() || likeId) === userIdStr
  );

  if (isLiked) {
    post.likes = (post.likes || []).filter(
      (likeId) => (likeId?._id?.toString() || likeId?.toString() || likeId) !== userIdStr
    );
    if (post.author && post.author.toString() !== userIdStr) {
      await Notification.findOneAndDelete({
        recipient: post.author,
        sender: userId,
        type: 'like',
        post: post._id,
      });
    }
  } else {
    const alreadyLiked = (post.likes || []).some(
      (likeId) => (likeId?._id?.toString() || likeId?.toString() || likeId) === userIdStr
    );
    if (!alreadyLiked) {
      post.likes.push(userId);
      if (post.author && post.author.toString() !== userIdStr) {
        await Notification.create({
          recipient: post.author,
          sender: userId,
          type: 'like',
          post: post._id,
        });
      }
    }
  }

  await post.save();

  const likesList = (post.likes || []).map((l) => (l?._id || l).toString());

  res.status(200).json({
    likesCount: post.likes.length,
    isLiked: !isLiked,
    likes: likesList,
  });
});

/**
 * Add a comment to a post
 * POST /api/posts/:id/comments
 */
export const addCommentToPost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text } = req.body || {};

  if (!text || !text.trim()) {
    throw new ApiError(400, 'Comment text is required');
  }

  const post = await Post.findById(id);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const newComment = {
    author: req.user._id,
    text: text.trim(),
    createdAt: new Date(),
  };

  post.comments.push(newComment);
  await post.save();

  if (post.author && post.author.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: post.author,
      sender: req.user._id,
      type: 'comment',
      post: post._id,
      comment: text.trim().slice(0, 60),
    });
  }

  const populatedPost = await Post.findById(id).populate(
    'comments.author',
    'id name username avatarUrl'
  );

  const createdComment =
    populatedPost.comments[populatedPost.comments.length - 1];

  res.status(201).json({
    comment: createdComment,
    commentsCount: post.comments.length,
  });
});
