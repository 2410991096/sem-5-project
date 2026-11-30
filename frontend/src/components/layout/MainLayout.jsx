import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';
import { Toast } from './Toast';
import { RightRail } from './RightRail';
import { CreatePostModal } from '@/components/post/CreatePostModal';
import { useUIStore } from '@/store/uiStore';

export function MainLayout() {
  const { openCreatePostModal } = useUIStore();
  const location = useLocation();

  // Full-width view for specific settings/edit forms or post detail two-column view
  const isFullWidthPage = location.pathname.startsWith('/settings') || location.pathname.startsWith('/post/');
  const showRightRail = !isFullWidthPage;

  return (
    <div className="min-h-screen bg-cream text-ink font-sans flex flex-col antialiased">
      {/* Top bar (Sticky, cream background, 1px bottom border #EFE6D8) */}
      <Navbar onOpenCreatePost={openCreatePostModal} />

      {/* Main Centred Container: max-width 1040px, two columns with 24px gap */}
      <div className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8 flex items-start gap-6">
        {/* Main Feed Column (Flexible) */}
        <main className="flex-1 min-w-0">
          <Outlet context={{ onOpenCreatePost: openCreatePostModal }} />
        </main>

        {/* 290px Right Rail: hidden below 1024px (lg:block), 24px gap */}
        {showRightRail && (
          <aside
            aria-label="Sidebar Rail"
            className="w-[290px] shrink-0 hidden lg:block sticky top-20"
          >
            <RightRail />
          </aside>
        )}
      </div>

      {/* Fixed bottom tab bar on mobile (below 768px / md:hidden) */}
      <BottomNav onOpenCreatePost={openCreatePostModal} />

      {/* Real-time event toast sliding in from top centre */}
      <Toast />

      {/* Global Create Post Modal */}
      <CreatePostModal />
    </div>
  );
}

export default MainLayout;
