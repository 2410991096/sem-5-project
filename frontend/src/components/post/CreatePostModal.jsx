import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Plus, MapPin, Loader2 } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/store/uiStore';
import { usePostsStore } from '@/store/usePostsStore';
import { useAuthStore } from '@/store/useAuthStore';

const MAX_IMAGES = 5;

/**
 * Parses caption and wraps #hashtags in an orange span
 */
function renderHighlightedCaption(text) {
  if (!text) return null;
  const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('#')) {
      return (
        <span key={index} className="text-accent font-medium">
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function CreatePostModal({ isOpen: propIsOpen, onClose: propOnClose }) {
  const { isCreatePostModalOpen, closeCreatePostModal } = useUIStore();
  const { addPost } = usePostsStore();
  const { user } = useAuthStore();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isCreatePostModalOpen;

  const [images, setImages] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('Goa, India');
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const backdropRef = useRef(null);

  const handleClose = useCallback(() => {
    if (propOnClose) {
      propOnClose();
    } else {
      closeCreatePostModal();
    }
  }, [propOnClose, closeCreatePostModal]);

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  // Synchronize textarea scroll with highlighting backdrop
  const handleTextareaScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Compress and add images
  const processFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const availableSlots = MAX_IMAGES - images.length;
    if (availableSlots <= 0) return;

    const filesToProcess = Array.from(fileList)
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, availableSlots);

    if (filesToProcess.length === 0) return;

    setIsCompressing(true);

    const compressionOptions = {
      maxSizeMB: 1, // Max 1MB
      maxWidthOrHeight: 1600, // Max width 1600px
      useWebWorker: true,
    };

    const newImages = [];

    for (const file of filesToProcess) {
      const originalBytes = file.size;
      let compressedFile = file;

      try {
        compressedFile = await imageCompression(file, compressionOptions);
      } catch (err) {
        console.warn('Image compression fallback:', err);
      }

      const compressedBytes = compressedFile.size;
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(compressedFile);
      });

      newImages.push({
        id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        url: dataUrl,
        dataUrl,
        originalBytes,
        compressedBytes,
      });
    }

    setImages((prev) => [...prev, ...newImages]);
    setIsCompressing(false);
  };

  const handleFileChange = (e) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveImage = (idToRemove) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== idToRemove);
      const target = prev.find((img) => img.id === idToRemove);
      if (target?.url) {
        URL.revokeObjectURL(target.url);
      }
      return filtered;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && images.length === 0) return;

    setIsSubmitting(true);
    try {
      await addPost({
        content: caption.trim(),
        location: location.trim() || 'Somewhere peaceful',
        images: images.map((img) => img.dataUrl || img.url),
        author: {
          id: user?.id || user?._id,
          name: user?.name || user?.username || 'User',
          username: user?.username || 'user',
          avatar: user?.avatar || user?.avatarUrl || '',
        },
      });

      // Reset and close
      setImages([]);
      setCaption('');
      setLocation('Goa, India');
      handleClose();
    } catch (err) {
      console.error('Failed to submit post:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Calculate compression statistics
  const totalOriginalMB = (
    images.reduce((acc, img) => acc + (img.originalBytes || 0), 0) /
    (1024 * 1024)
  ).toFixed(1);

  const totalCompressedMB = (
    images.reduce((acc, img) => acc + (img.compressedBytes || 0), 0) /
    (1024 * 1024)
  ).toFixed(1);

  const isPostDisabled =
    (!caption.trim() && images.length === 0) || isCompressing || isSubmitting;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      style={{ backgroundColor: 'rgba(26, 26, 26, 0.38)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150"
    >
      {/* Centred white card 380px wide */}
      <div
        className="w-[380px] max-w-[calc(100vw-32px)] bg-card rounded-card border border-line p-5 shadow-2xl relative space-y-4 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header "New post" with a close icon */}
        <div className="flex items-center justify-between pb-1">
          <h2 id="modal-title" className="text-base font-bold text-ink">
            New post
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-muted hover:text-ink p-1 rounded-full hover:bg-cream transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Image Preview & Add Row */}
        <div>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 ${
              isDragging ? 'ring-2 ring-accent/60 rounded-[8px]' : ''
            }`}
          >
            {/* 70px Thumbnails with small dark remove button */}
            {images.map((img) => (
              <div
                key={img.id}
                className="w-[70px] h-[70px] rounded-[8px] object-cover relative shrink-0 border border-line bg-cream overflow-visible group"
              >
                <img
                  src={img.url}
                  alt="Upload preview"
                  className="w-full h-full object-cover rounded-[8px]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(img.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black/80 hover:bg-black text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  aria-label="Remove image"
                >
                  <X className="w-3 h-3 stroke-[2.5]" />
                </button>
              </div>
            ))}

            {/* Dashed orange "+" tile for adding more (up to 5 images) */}
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCompressing}
                className="w-[70px] h-[70px] rounded-[8px] border-2 border-dashed border-accent/60 hover:border-accent flex items-center justify-center text-accent bg-accent/5 hover:bg-accent/10 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                aria-label="Add photo"
              >
                {isCompressing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Plus className="w-5 h-5" strokeWidth={2} />
                )}
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Compression status text */}
          {images.length > 0 && (
            <p className="text-xs text-muted mt-2">
              {images.length} of {MAX_IMAGES} images · compressed {totalOriginalMB} MB →{' '}
              {totalCompressedMB} MB
            </p>
          )}
        </div>

        {/* Caption Textarea with orange hashtags */}
        <div className="relative w-full rounded-[8px] border border-line bg-card focus-within:border-accent transition-colors overflow-hidden">
          {/* Highlight backdrop */}
          <div
            ref={backdropRef}
            aria-hidden="true"
            className="w-full h-[96px] p-3 text-xs sm:text-sm font-sans leading-relaxed whitespace-pre-wrap break-words pointer-events-none select-none overflow-y-auto"
          >
            {caption ? (
              renderHighlightedCaption(caption)
            ) : (
              <span className="text-muted">
                What's on your mind? Add #hashtags...
              </span>
            )}
          </div>

          {/* Actual transparent textarea with visible caret */}
          <textarea
            ref={textareaRef}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onScroll={handleTextareaScroll}
            rows={3}
            className="absolute inset-0 w-full h-full p-3 text-xs sm:text-sm font-sans leading-relaxed bg-transparent text-transparent caret-ink resize-none focus:outline-none border-0"
            autoFocus
          />
        </div>

        {/* Location input with map-pin icon */}
        <div className="flex items-center gap-2 border border-line rounded-[8px] px-3 py-2 bg-card focus-within:border-accent transition-colors">
          <MapPin className="w-4 h-4 text-muted shrink-0" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Add location"
            className="w-full bg-transparent text-xs sm:text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        {/* Action buttons: Cancel (ghost) and Post (orange) */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleClose}
            className="bg-card hover:bg-cream border border-line text-ink text-xs px-4 py-2 h-8.5 rounded-button font-medium cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            disabled={isPostDisabled}
            className="bg-accent hover:bg-accent-hover text-white text-xs px-5 py-2 h-8.5 rounded-button font-semibold shadow-xs disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CreatePostModal;