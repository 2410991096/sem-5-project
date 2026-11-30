import React, { useState, useRef } from 'react';
import { Camera, Lock, Shield, Check, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { BRAND } from '@/config/brand';

export function Settings() {
  const navigate = useNavigate();
  const {
    user,
    updateProfile,
    isPrivateAccount,
    togglePrivateAccount,
    blockedUsers,
    unblockUser,
  } = useAuthStore();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fileInputRef = useRef(null);

  // Handle uploading an avatar photo
  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatarPreview(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    updateProfile({
      name: name.trim(),
      bio: bio.trim(),
      avatar: avatarPreview,
    });

    setSavedSuccess(true);
    useToastStore.getState().showRippleToast(
      BRAND.name,
      '',
      'Your profile settings have been saved.'
    );

    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  const handleUnblock = (userId, username) => {
    unblockUser(userId);
    useToastStore.getState().showRippleToast(
      BRAND.name,
      '',
      `Unblocked @${username}`
    );
  };

  return (
    <div className="w-full max-w-[520px] mx-auto space-y-5 pb-12 antialiased">
      {/* Top back navigation button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink">Settings</h1>
        <p className="text-xs text-muted mt-0.5">
          Manage your profile, account preferences, and privacy on {BRAND.name}.
        </p>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-2.5 rounded-card text-xs font-medium flex items-center gap-2 animate-in fade-in duration-150">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Settings Main Card */}
      <Card className="bg-card border border-line rounded-card p-6 shadow-card space-y-6 divide-y divide-line">
        {/* Section 1: Edit Avatar, Name & Bio */}
        <form onSubmit={handleSave} className="space-y-4">
          <h2 className="text-sm font-semibold text-ink">Public Profile</h2>

          {/* Edit Avatar */}
          <div className="flex items-center gap-4 pt-1">
            <div className="relative">
              <Avatar
                src={avatarPreview}
                name={name || user?.initials}
                size="xl"
                className="w-16 h-16 text-lg border border-line"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-accent hover:bg-accent-hover text-white p-1 rounded-full shadow-xs cursor-pointer transition-colors"
                aria-label="Upload photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs px-3 py-1.5 h-7 rounded-button border border-line hover:bg-cream text-ink cursor-pointer"
                >
                  Change photo
                </Button>

                {avatarPreview && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="text-xs text-muted hover:text-rose-600 flex items-center gap-1 transition-colors px-2 py-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-muted">
                JPG or PNG. Defaults to initials circle when empty.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
            />
          </div>

          {/* Name input */}
          <div className="space-y-1 pt-2">
            <label className="text-xs font-semibold text-ink">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              className="w-full bg-card border border-line rounded-[8px] px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Bio input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-ink">Bio</label>
              <span className="text-[11px] text-muted">{bio.length}/150</span>
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 150))}
              placeholder="Write a brief bio about yourself..."
              rows={3}
              className="w-full bg-card border border-line rounded-[8px] p-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent resize-none transition-colors"
            />
          </div>

          {/* Save Profile Button */}
          <div className="pt-1">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="bg-accent hover:bg-accent-hover text-white text-xs px-4 py-2 h-8 rounded-button font-medium shadow-xs cursor-pointer"
            >
              Save profile
            </Button>
          </div>
        </form>

        {/* Section 2: Privacy / Private Account Toggle */}
        <div className="pt-6 space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-semibold text-ink">Privacy</h2>
          </div>

          <div className="flex items-start justify-between gap-4 p-3.5 rounded-card bg-cream/50 border border-line/70">
            <div className="space-y-0.5 min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink">Private account</p>
              <p className="text-[11px] text-muted leading-relaxed">
                When your account is private, only people you approve can see your
                moments, followers, and profile details on {BRAND.name}.
              </p>
            </div>

            {/* Accessible Switch Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={isPrivateAccount}
              onClick={togglePrivateAccount}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isPrivateAccount ? 'bg-accent' : 'bg-line'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  isPrivateAccount ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Section 3: List of Blocked Users with Unblock buttons */}
        <div className="pt-6 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-semibold text-ink">Blocked Users</h2>
          </div>

          <p className="text-[11px] text-muted">
            Blocked users cannot follow you, comment on your posts, or message you.
          </p>

          <div className="divide-y divide-line border border-line rounded-card overflow-hidden bg-card">
            {blockedUsers.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted">
                You haven't blocked anyone.
              </div>
            ) : (
              blockedUsers.map((blocked) => (
                <div
                  key={blocked.id}
                  className="flex items-center justify-between p-3 gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0 ${
                        blocked.avatarColor || 'bg-muted'
                      }`}
                    >
                      {blocked.initials ||
                        blocked.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-ink truncate">
                        {blocked.name}
                      </p>
                      <p className="text-[11px] text-muted truncate">
                        @{blocked.username}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUnblock(blocked.id, blocked.username)}
                    className="text-xs px-3 py-1 h-7 rounded-button border border-line bg-card hover:bg-cream text-ink font-medium shrink-0 cursor-pointer"
                  >
                    Unblock
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default Settings;