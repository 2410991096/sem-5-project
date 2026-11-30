import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UserX, LogIn, UserPlus } from 'lucide-react';
import {
  ProfileHeader,
  ProfileTabs,
  ProfilePostGrid,
  PrivateAccountNotice,
} from '@/components/profile';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore, getAuthToken } from '@/store/useAuthStore';
import { usePostsStore } from '@/store/usePostsStore';
import { useToastStore } from '@/store/toastStore';

export function Profile() {
  const { username } = useParams();
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const { posts, getSavedPosts, toggleFollow: storeToggleFollow } = usePostsStore();

  const [activeTab, setActiveTab] = useState('Posts');
  const [otherUser, setOtherUser] = useState(null);
  const [loadingOther, setLoadingOther] = useState(false);
  const [otherNotFound, setOtherNotFound] = useState(false);
  const [followState, setFollowState] = useState('Follow');

  const cleanParam = (username || '').toLowerCase().replace(/^@/, '');
  const cleanCurrent = (currentUser?.username || '').toLowerCase().replace(/^@/, '');
  const isOwnProfile = !cleanParam || cleanParam === cleanCurrent || cleanParam === 'me';
  const targetUsername = isOwnProfile ? cleanCurrent : cleanParam;

  // Fetch other user if viewing someone else's profile
  useEffect(() => {
    if (!isAuthenticated || !currentUser || isOwnProfile || !cleanParam) {
      return;
    }

    let isMounted = true;
    setLoadingOther(true);
    setOtherNotFound(false);

    const token = getAuthToken();

    fetch(`/api/users/${encodeURIComponent(cleanParam)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (data?.user) {
          setOtherUser(data.user);
          setFollowState(data.user.isFollowing ? 'Following' : 'Follow');
        } else {
          setOtherNotFound(true);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setOtherNotFound(true);
      })
      .finally(() => {
        if (isMounted) setLoadingOther(false);
      });

    return () => {
      isMounted = false;
    };
  }, [cleanParam, isOwnProfile, isAuthenticated, currentUser]);

  // Fetch posts for this profile strictly from the backend MongoDB API
  useEffect(() => {
    if (!targetUsername) return;
    let isMounted = true;
    const token = getAuthToken();

    fetch(`/api/posts/user/${encodeURIComponent(targetUsername)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted || !data?.posts) return;
        usePostsStore.getState().setFeedPosts(data.posts);
      })
      .catch((err) => console.warn('Failed to load user posts:', err));

    return () => {
      isMounted = false;
    };
  }, [targetUsername]);

  // If the user is NOT logged in, show clear "User not logged in" prompt
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="py-12 sm:py-20 flex items-center justify-center">
        <Card className="w-full max-w-[400px] p-8 bg-card border border-line rounded-card shadow-card text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-cream border border-line mx-auto flex items-center justify-center text-muted shadow-subtle">
            <UserX className="w-8 h-8 stroke-[1.75]" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-ink">User not logged in</h1>
            <p className="text-xs text-muted leading-relaxed max-w-xs mx-auto">
              Please log in to view your profile, shared moments, and saved collections.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Link to="/login" state={{ from: { pathname: '/profile' } }} className="flex-1">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<LogIn className="w-4 h-4" />}
                className="w-full py-2.5 text-xs font-semibold shadow-xs justify-center"
              >
                Log in
              </Button>
            </Link>
            <Link to="/register" className="flex-1">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<UserPlus className="w-4 h-4" />}
                className="w-full py-2.5 text-xs font-semibold border border-line justify-center"
              >
                Sign up
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // Handle other user loading state
  if (!isOwnProfile && loadingOther) {
    return (
      <div className="py-16 text-center text-muted">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">Loading profile...</p>
      </div>
    );
  }

  // Handle other user not found
  if (!isOwnProfile && (otherNotFound || !otherUser)) {
    return (
      <div className="py-12 sm:py-16 flex items-center justify-center">
        <Card className="w-full max-w-[380px] p-8 bg-card border border-line rounded-card shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-cream border border-line mx-auto flex items-center justify-center text-muted">
            <UserX className="w-7 h-7 stroke-[1.75]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">User not found</h2>
            <p className="text-xs text-muted mt-1">This user does not exist on Ripple.</p>
          </div>
          <Link to="/explore">
            <Button variant="primary" size="sm" className="mt-2 text-xs">
              Explore users
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Filter own posts from the posts store
  const ownPosts = posts
    .filter((p) => {
      const authorUsername = (p.author?.username || p.author?.name || '').toLowerCase().replace(/^@/, '');
      return authorUsername === cleanCurrent;
    })
    .map((p) => ({
      id: p.id || p._id,
      image: p.exploreImage || (p.images && p.images[0]) || '',
      images: p.images || [],
      likes: p.likesCount ?? (Array.isArray(p.likes) ? p.likes.length : (p.likes ?? 0)),
      commentsCount: p.commentsCount ?? (Array.isArray(p.comments) ? p.comments.length : (p.commentsCount ?? 0)),
      comments: p.comments || [],
      content: p.content || '',
      timestamp: p.timestamp || 'Just now',
    }));

  // Build the active profile data (real stored user info only, no hardcoded placeholder data)
  const profileData = isOwnProfile
    ? {
        id: currentUser.id || currentUser._id,
        name: currentUser.name || currentUser.username,
        username: currentUser.username,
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
          ? new Date(currentUser.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })
          : 'Joined recently',
        isPrivate: Boolean(currentUser.isPrivate),
        isOwnProfile: true,
        stats: {
          posts: ownPosts.length,
          followers: currentUser.followerCount ?? currentUser.stats?.followers ?? 0,
          following: currentUser.followingCount ?? currentUser.stats?.following ?? 0,
        },
      }
    : {
        id: otherUser.id || otherUser._id,
        name: otherUser.name || otherUser.username,
        username: otherUser.username,
        handle: `@${otherUser.username}`,
        initials: (otherUser.name || otherUser.username || 'U').slice(0, 2).toUpperCase(),
        avatar: otherUser.avatar || otherUser.avatarUrl || '',
        avatarColor: otherUser.avatarColor || 'bg-accent',
        location: otherUser.location || '',
        bio: otherUser.bio || '',
        website: otherUser.website || '',
        joined: otherUser.createdAt
          ? new Date(otherUser.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })
          : otherUser.joined || 'Joined recently',
        isPrivate: Boolean(otherUser.isPrivate),
        isOwnProfile: false,
        stats: {
          posts: otherUser.stats?.posts ?? otherUser.postCount ?? 0,
          followers: otherUser.stats?.followers ?? otherUser.followerCount ?? 0,
          following: otherUser.stats?.following ?? otherUser.followingCount ?? 0,
        },
        posts: otherUser.posts || [],
      };

  const isPrivate = Boolean(profileData.isPrivate);
  const isFollowing = followState === 'Following';

  const handleToggleFollow = async () => {
    const targetUsername = profileData.username;
    if (!targetUsername) return;

    if (isPrivate) {
      if (followState === 'Follow') {
        setFollowState('Requested');
        useToastStore
          .getState()
          .showRippleToast(
            profileData.name,
            profileData.avatar,
            `Follow request sent to @${profileData.username}`
          );
      } else {
        setFollowState('Follow');
      }
    } else {
      const nextState = followState === 'Follow' ? 'Following' : 'Follow';
      setFollowState(nextState);
    }

    const result = await storeToggleFollow(targetUsername);
    if (result && typeof result.isFollowing === 'boolean') {
      setFollowState(result.isFollowing ? 'Following' : (isPrivate && followState === 'Requested' ? 'Requested' : 'Follow'));
      if (typeof result.followerCount === 'number') {
        setOtherUser((prev) =>
          prev ? { ...prev, followerCount: result.followerCount, isFollowing: result.isFollowing } : prev
        );
      }
    }
  };

  const handleMessage = () => {
    useToastStore
      .getState()
      .showRippleToast(
        'Ripple',
        '',
        `Direct messaging with @${profileData.username} will be available soon!`
      );
  };

  // Posts by this user (ONLY actual posts by the user, zero mock fallback)
  const userPosts = isOwnProfile ? ownPosts : profileData.posts || [];

  // Saved posts (only user's actual saved posts)
  const savedPosts = isOwnProfile
    ? getSavedPosts().map((p) => ({
        id: p.id,
        image: p.exploreImage || (p.images && p.images[0]) || '',
        images: p.images || [],
        likes: p.likes ?? 0,
        commentsCount: p.commentsCount ?? 0,
        content: p.content,
        timestamp: p.timestamp || 'Recent',
      }))
    : [];

  // Tagged posts (only posts where the user is genuinely tagged)
  const taggedPosts = isOwnProfile
    ? posts
        .filter((p) => {
          return (
            p.taggedUsers?.some((u) => u.toLowerCase().replace(/^@/, '') === cleanCurrent) ||
            (p.content && p.content.toLowerCase().includes(`@${cleanCurrent}`))
          );
        })
        .map((p) => ({
          id: p.id,
          image: p.exploreImage || (p.images && p.images[0]) || '',
          images: p.images || [],
          likes: p.likes ?? 0,
          commentsCount: p.commentsCount ?? 0,
          content: p.content,
          timestamp: p.timestamp || 'Recent',
        }))
    : [];

  const postsToDisplay =
    activeTab === 'Saved'
      ? savedPosts
      : activeTab === 'Tagged'
      ? taggedPosts
      : userPosts;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Header card */}
      <ProfileHeader
        user={profileData}
        isOwnProfile={isOwnProfile}
        followState={followState}
        onToggleFollow={handleToggleFollow}
        onMessage={handleMessage}
      />

      {/* 2. Tabs */}
      <ProfileTabs
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        isOwnProfile={isOwnProfile}
      />

      {/* 3. Grid or Private Notice */}
      {isPrivate && !isFollowing && !isOwnProfile ? (
        <PrivateAccountNotice />
      ) : (
        <ProfilePostGrid
          posts={postsToDisplay}
          emptyMessage={
            activeTab === 'Saved'
              ? 'No saved moments yet.'
              : activeTab === 'Tagged'
              ? 'No photos tagged of you yet.'
              : 'No moments posted yet.'
          }
        />
      )}
    </div>
  );
}

export default Profile;
