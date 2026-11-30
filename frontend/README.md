# Ripple Frontend

A modern, refined social photo and micro-moment sharing application built with **React 18**, **Vite**, **Tailwind CSS**, **React Router v6**, **Zustand**, and **lucide-react**, faithfully matching the Ripple visual design reference.

---

## 🎨 Theme Tokens & Design System

- **Colors**:
  - `cream`: `#FBF6EE` (page background)
  - `card`: `#FFFFFF` (card surfaces)
  - `line`: `#EFE6D8` (borders & subtle dividers)
  - `accent`: `#F2501F` (primary action & highlights)
  - `ink`: `#1A1A1A` (primary typography)
  - `muted`: `#8A8A8A` (subtext & inactive icons)
- **Typography**:
  - UI / Body: `Inter` loaded via Google Fonts
  - Brand Logo: `Fraunces (700)` loaded via Google Fonts
- **Corner Radii**:
  - `cards`: `12px` (`rounded-card`)
  - `buttons`: `8px` (`rounded-button`)
  - `search`: `9999px` (`rounded-search`)

---

## 📁 Project Structure

```
frontend/
├── public/
│   └── favicon.svg      # Ripple concentric circles icon
├── src/
│   ├── assets/          # Static assets & media
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Logo.jsx         # Wordmark with 3 concentric pulsing rings
│   │   │   ├── Button.jsx       # Primary orange, ghost, outline, sizing
│   │   │   ├── Avatar.jsx       # Image or dark circle with initials (AM)
│   │   │   ├── Card.jsx         # Card container (12px radius, line border)
│   │   │   ├── Skeleton.jsx     # Pulse shimmer placeholders
│   │   │   └── Chip.jsx         # Category & hashtag filter pills
│   │   ├── layout/
│   │   │   ├── Navbar.jsx       # Top navigation bar with active indicators
│   │   │   └── Footer.jsx       # Footer with brand name and tagline
│   │   ├── feed/
│   │   │   ├── PostCard.jsx     # Feed cards with single & multi-image carousel
│   │   │   ├── Sidebar.jsx      # Suggested for you, Trending today, Recently active
│   │   │   └── CreatePostModal.jsx # New post creation with image presets & tags
│   │   ├── notifications/
│   │   │   └── NotificationItem.jsx # Interactive notification item
│   │   └── profile/
│   │       └── ProfileHeader.jsx    # Profile cover banner & user stats
│   ├── config/
│   │   └── brand.js     # Single source of truth for brand metadata
│   ├── hooks/
│   │   └── useDebounce.js
│   ├── pages/
│   │   ├── Home.jsx             # Main feed matching reference
│   │   ├── Explore.jsx          # Search, category filters, photo grid
│   │   ├── Notifications.jsx    # Unread alerts, likes, comments, mentions
│   │   ├── Profile.jsx          # User banner, bio, stats, posts tabs
│   │   ├── PostDetail.jsx       # Single post view & comments
│   │   ├── Settings.jsx         # Profile edit & theme tokens guide
│   │   ├── Login.jsx            # Sign in view
│   │   └── Register.jsx         # Sign up view
│   ├── store/
│   │   ├── useAuthStore.js      # Auth state & current user
│   │   ├── usePostsStore.js     # Posts, likes, bookmarks, comments
│   │   └── useNotificationsStore.js # Notifications & unread badge
│   ├── lib/
│   │   └── utils.js             # Formatting & classnames utility
│   ├── mock/
│   │   └── data.js              # Curated mock users, posts, trends
│   ├── App.jsx                  # Router configuration & modal state
│   ├── index.css                # Tailwind base directives
│   └── main.jsx                 # React 18 DOM mount point
├── index.html                   # Fonts & meta
├── tailwind.config.js           # Theme token definitions
├── postcss.config.js
└── package.json
```

---

## 🚦 Available Routes

| Route | Description |
|---|---|
| `/` | **Home Feed**: Dual-column layout with posts and sidebar matching visual reference |
| `/explore` | **Explore**: Tag chips, search, featured creators, photo gallery |
| `/notifications` | **Notifications**: Filterable activity stream with unread badge counter |
| `/u/:username` | **Profile**: User profile banner, stats, and tabbed posts/liked/saved |
| `/post/:id` | **Post Detail**: Dedicated view for a single post with comments |
| `/settings` | **Settings**: Edit public profile & view theme token specifications |
| `/login` | **Login**: Authentication entry |
| `/register` | **Register**: New account onboarding |

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```
