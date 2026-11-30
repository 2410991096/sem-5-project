import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Home } from '@/pages/Home';
import { Explore } from '@/pages/Explore';
import { Notifications } from '@/pages/Notifications';
import { Profile } from '@/pages/Profile';
import { PostDetail } from '@/pages/PostDetail';
import { Settings } from '@/pages/Settings';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { BRAND } from '@/config/brand';
import { useAuthStore } from '@/store/authStore';

export function App() {
  const location = useLocation();
  const initAuth = useAuthStore((s) => s.initAuth);

  useEffect(() => {
    initAuth?.();
  }, [initAuth]);

  // Synchronize browser tab title and meta description with BRAND configuration
  useEffect(() => {
    const path = location.pathname;
    let pageTitle = `${BRAND.name}`;
    if (path === '/explore') pageTitle = `Explore · ${BRAND.name}`;
    else if (path === '/notifications') pageTitle = `Notifications · ${BRAND.name}`;
    else if (path.startsWith('/u/')) pageTitle = `Profile · ${BRAND.name}`;
    else if (path.startsWith('/post/')) pageTitle = `Post · ${BRAND.name}`;
    else if (path === '/settings') pageTitle = `Settings · ${BRAND.name}`;
    else if (path === '/login') pageTitle = `Sign in · ${BRAND.name}`;
    else if (path === '/register') pageTitle = `Create account · ${BRAND.name}`;
    else if (path === '/') pageTitle = `${BRAND.name} · ${BRAND.tagline}`;

    document.title = pageTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = BRAND.tagline;
  }, [location.pathname]);

  return (
    <Routes>
      {/* App shell routes wrapped by MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/u/:username" element={<Profile />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Standalone Authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;
