import { CURRENT_USER } from '@/mock/data';
import { MOCK_POSTS } from '@/mock/posts';

export const OWN_PROFILE = {
  id: CURRENT_USER.id || 'user-am',
  username: CURRENT_USER.username || 'am',
  name: CURRENT_USER.name || 'Alex Morgan',
  handle: CURRENT_USER.handle || '@alexm',
  initials: 'AM',
  avatar: '',
  avatarColor: 'bg-ink',
  location: CURRENT_USER.location || 'Mumbai, India',
  bio: CURRENT_USER.bio || 'Visual designer & photographer based in Mumbai. Finding peace between pixels and mountains.',
  website: CURRENT_USER.website || 'https://alexmorgan.design',
  joined: CURRENT_USER.joined || 'March 2024',
  isPrivate: false,
  isFollowing: false,
  isOwnProfile: true,
  stats: {
    posts: 28,
    followers: '1.4k',
    following: 382,
  },
};

export const PUBLIC_PROFILE = {
  id: 'user-maya',
  username: 'maya.k',
  name: 'Maya Kapoor',
  handle: '@maya.k',
  initials: 'M',
  avatar: '', // Render bold initial circle matching screenshot
  avatarColor: 'bg-[#E07A5F]', // Exact terracotta tone from mockup
  location: 'Goa',
  bio: 'Chasing golden hours and good chai.',
  website: 'https://mayakapoor.photo',
  joined: 'January 2024',
  isPrivate: false,
  isFollowing: false,
  isOwnProfile: false,
  stats: {
    posts: 128,
    followers: '2.4k',
    following: 310,
  },
  posts: [
    {
      id: 'post-1',
      image: 'https://picsum.photos/seed/goasunset/800/800',
      likes: 1204,
      commentsCount: 84,
      content: 'Golden hour from the terrace, finally. #sunset #goa',
    },
    {
      id: 'post-maya-2',
      image: 'https://picsum.photos/seed/terracotta_pots/800/800',
      likes: 842,
      commentsCount: 45,
      content: 'Earthen textures and coastal clays. #pottery #goa',
    },
    {
      id: 'post-maya-3',
      image: 'https://picsum.photos/seed/blue_ocean_waves/800/800',
      likes: 2130,
      commentsCount: 112,
      content: 'Calm tides on Ashvem beach. #sea #coastal',
    },
    {
      id: 'post-maya-4',
      image: 'https://picsum.photos/seed/palm_leaf_shadow/800/800',
      likes: 670,
      commentsCount: 31,
      content: 'Afternoon shadows under the coconut trees. #peace',
    },
    {
      id: 'post-maya-5',
      image: 'https://picsum.photos/seed/terracotta_tiles/800/800',
      likes: 1540,
      commentsCount: 68,
      content: 'Portuguese architecture in Fontainhas. #heritage',
    },
    {
      id: 'post-maya-6',
      image: 'https://picsum.photos/seed/green_paddy_field/800/800',
      likes: 1890,
      commentsCount: 92,
      content: 'Emerald fields after the shower. #monsoon #goa',
    },
  ],
};

export const PRIVATE_PROFILE = {
  id: 'user-priya',
  username: 'priya.k',
  name: 'Priya Kapoor',
  handle: '@priya.k',
  initials: 'P',
  avatar: '',
  avatarColor: 'bg-[#4F772D]',
  location: 'Jaipur, India',
  bio: 'Private sketches and curations from contemporary spaces. Thoughts kept close.',
  website: 'https://priyakapoor.art',
  joined: 'May 2024',
  isPrivate: true,
  isFollowing: false,
  isOwnProfile: false,
  stats: {
    posts: 42,
    followers: '3.6k',
    following: 180,
  },
  posts: [
    {
      id: 'post-priya-1',
      image: 'https://picsum.photos/seed/jaipur_courtyard/800/800',
      likes: 540,
      commentsCount: 28,
      content: 'Quiet morning in the courtyard. #jaipur',
    },
    {
      id: 'post-priya-2',
      image: 'https://picsum.photos/seed/art_sketchbook/800/800',
      likes: 720,
      commentsCount: 39,
      content: 'Charcoal studies of old city gates. #sketch',
    },
    {
      id: 'post-priya-3',
      image: 'https://picsum.photos/seed/brass_antiques/800/800',
      likes: 910,
      commentsCount: 52,
      content: 'Antique brass vessels and warm linen. #vintage',
    },
    {
      id: 'post-priya-4',
      image: 'https://picsum.photos/seed/marigold_garlands/800/800',
      likes: 1120,
      commentsCount: 64,
      content: 'Fresh marigolds at dawn. #fragrance #jaipur',
    },
    {
      id: 'post-priya-5',
      image: 'https://picsum.photos/seed/terracotta_urn/800/800',
      likes: 430,
      commentsCount: 19,
      content: 'Studio light falling through jali screens.',
    },
    {
      id: 'post-priya-6',
      image: 'https://picsum.photos/seed/pink_sandstone/800/800',
      likes: 850,
      commentsCount: 47,
      content: 'Carved sandstone arches. #heritage',
    },
  ],
};

/**
 * Resolves a profile by username with fallback to dynamic profiles
 */
export function getProfileByUsername(username, currentUser) {
  const clean = (username || '').toLowerCase().replace(/^@/, '');
  const currentClean = (currentUser?.username || '').toLowerCase().replace(/^@/, '');

  if (!clean || clean === 'me' || (currentClean && clean === currentClean)) {
    if (currentUser) {
      return {
        id: currentUser.id || currentUser._id,
        username: currentUser.username,
        name: currentUser.name || currentUser.username,
        handle: currentUser.handle || `@${currentUser.username}`,
        initials:
          currentUser.initials ||
          (currentUser.name || currentUser.username || 'U').slice(0, 2).toUpperCase(),
        avatar: currentUser.avatar || currentUser.avatarUrl || '',
        avatarColor: 'bg-ink',
        location: currentUser.location || '',
        bio: currentUser.bio || '',
        website: currentUser.website || '',
        joined: currentUser.createdAt
          ? new Date(currentUser.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          : 'Recently joined',
        isPrivate: Boolean(currentUser.isPrivate),
        isFollowing: false,
        isOwnProfile: true,
        stats: {
          posts: currentUser.stats?.posts ?? currentUser.postCount ?? 0,
          followers: currentUser.stats?.followers ?? currentUser.followerCount ?? 0,
          following: currentUser.stats?.following ?? currentUser.followingCount ?? 0,
        },
        posts: [],
      };
    }
    return { ...OWN_PROFILE, isOwnProfile: true };
  }

  if (clean === 'maya.k' || clean === 'maya') {
    return { ...PUBLIC_PROFILE };
  }

  if (clean === 'priya.k' || clean === 'priya') {
    return { ...PRIVATE_PROFILE };
  }

  // Dynamic fallback for any other username
  const matchingPosts = MOCK_POSTS.filter(
    (p) => p.author?.username?.toLowerCase() === clean || p.author?.name?.toLowerCase() === clean
  );

  return {
    id: `user-${clean}`,
    username: clean,
    name: clean,
    handle: `@${clean}`,
    initials: clean.slice(0, 2).toUpperCase(),
    avatar: `https://picsum.photos/seed/${clean}/150/150`,
    avatarColor: 'bg-accent',
    location: 'India',
    bio: 'Storyteller and visual enthusiast on Ripple.',
    website: `https://${clean}.ripple.social`,
    joined: '2024',
    isPrivate: false,
    isFollowing: false,
    isOwnProfile: false,
    stats: {
      posts: matchingPosts.length || 18,
      followers: '1.2k',
      following: 240,
    },
    posts: matchingPosts.map((p) => ({
      id: p.id,
      image: p.exploreImage || (p.images && p.images[0]) || `https://picsum.photos/seed/${p.id}/800/800`,
      likes: p.likes,
      commentsCount: p.commentsCount,
      content: p.content,
    })),
  };
}

export default {
  OWN_PROFILE,
  PUBLIC_PROFILE,
  PRIVATE_PROFILE,
  getProfileByUsername,
};