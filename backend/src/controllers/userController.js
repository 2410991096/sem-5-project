import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Get suggested users to follow
 * GET /api/users/suggested
 */
export const getSuggestedUsers = asyncHandler(async (req, res) => {
  const currentUserId = req.user?._id;

  const filter = {};
  if (currentUserId) {
    filter._id = { $ne: currentUserId };
    filter.followers = { $ne: currentUserId };
  }

  const users = await User.find(filter)
    .select('name username avatarUrl bio followerCount')
    .sort({ followerCount: -1, createdAt: -1 })
    .limit(5);

  res.status(200).json({
    users: users.map((u) => {
      const json = u.toJSON();
      return {
        id: json.id,
        name: json.name || json.username,
        username: json.username,
        handle: `@${json.username}`,
        avatar: json.avatarUrl || '',
        isFollowing: false,
      };
    }),
  });
});

/**
 * Search users by username, name, or bio
 * GET /api/users/search?q=...
 */
export const searchUsers = asyncHandler(async (req, res) => {
  const { q = '' } = req.query;
  const currentUserId = req.user?._id?.toString();
  const cleanQuery = q.trim();

  const filter = {};
  if (cleanQuery) {
    filter.$or = [
      { username: { $regex: cleanQuery, $options: 'i' } },
      { name: { $regex: cleanQuery, $options: 'i' } },
      { bio: { $regex: cleanQuery, $options: 'i' } },
    ];
  }

  const users = await User.find(filter)
    .select('name username avatarUrl bio followers followerCount')
    .sort({ followerCount: -1, createdAt: -1 })
    .limit(30);

  res.status(200).json({
    users: users.map((u) => {
      const isFollowing = currentUserId
        ? (u.followers || []).some(
            (id) => (id?._id?.toString() || id?.toString() || id) === currentUserId
          )
        : false;
      return {
        id: u._id.toString(),
        name: u.name || u.username,
        username: u.username,
        handle: `@${u.username}`,
        avatar: u.avatarUrl || '',
        bio: u.bio || '',
        followers: u.followers?.length || u.followerCount || 0,
        isFollowing,
      };
    }),
  });
});

/**
 * Get user profile by username
 * GET /api/users/:username
 */
export const getUserByUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;

  if (!username) {
    throw new ApiError(404, 'User not found');
  }

  const cleanUsername = username.toLowerCase().trim();
  const user = await User.findOne({ username: cleanUsername }).select('-email');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const currentUserId = req.user?._id?.toString();
  const isFollowing = currentUserId
    ? (user.followers || []).some(
        (id) => (id?._id?.toString() || id?.toString() || id) === currentUserId
      )
    : false;

  const json = user.toJSON();

  res.status(200).json({
    user: {
      ...json,
      isFollowing,
      followerCount: user.followers?.length || user.followerCount || 0,
      followingCount: user.following?.length || user.followingCount || 0,
    },
  });
});

/**
 * Toggle follow/unfollow on a user
 * POST /api/users/:username/follow
 */
export const toggleFollowUser = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const currentUserId = req.user._id;
  const currentUserIdStr = currentUserId.toString();

  const targetUser = await User.findOne({ username: username.toLowerCase().trim() });
  if (!targetUser) {
    throw new ApiError(404, 'User not found');
  }

  if (targetUser._id.toString() === currentUserIdStr) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const currentUser = await User.findById(currentUserId);
  if (!currentUser) {
    throw new ApiError(404, 'Current user not found');
  }

  const isFollowing = (targetUser.followers || []).some(
    (id) => (id?._id?.toString() || id?.toString() || id) === currentUserIdStr
  );

  if (isFollowing) {
    // Unfollow
    targetUser.followers = (targetUser.followers || []).filter(
      (id) => (id?._id?.toString() || id?.toString() || id) !== currentUserIdStr
    );
    currentUser.following = (currentUser.following || []).filter(
      (id) => (id?._id?.toString() || id?.toString() || id) !== targetUser._id.toString()
    );

    targetUser.followerCount = targetUser.followers.length;
    currentUser.followingCount = currentUser.following.length;

    await targetUser.save();
    await currentUser.save();

    // Clean up follow notification
    await Notification.findOneAndDelete({
      recipient: targetUser._id,
      sender: currentUserId,
      type: { $in: ['follow', 'request'] },
    });

    res.status(200).json({
      isFollowing: false,
      followerCount: targetUser.followerCount,
      followingCount: targetUser.followingCount,
    });
  } else {
    // Follow
    targetUser.followers = targetUser.followers || [];
    currentUser.following = currentUser.following || [];

    targetUser.followers.push(currentUserId);
    currentUser.following.push(targetUser._id);

    targetUser.followerCount = targetUser.followers.length;
    currentUser.followingCount = currentUser.following.length;

    await targetUser.save();
    await currentUser.save();

    // Create follow notification for target user
    await Notification.create({
      recipient: targetUser._id,
      sender: currentUserId,
      type: targetUser.isPrivate ? 'request' : 'follow',
    });

    res.status(200).json({
      isFollowing: true,
      followerCount: targetUser.followerCount,
      followingCount: targetUser.followingCount,
    });
  }
});
