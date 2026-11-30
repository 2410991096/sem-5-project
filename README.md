# Ripple

A modern photo and moment-sharing platform built with a React 18 frontend, Tailwind CSS, Zustand, and a planned Express + MongoDB backend.

## 📁 Repository Structure

```
loop/
├── frontend/          # React 18 + Vite frontend client (ripple-frontend)
│   ├── src/
│   │   ├── assets/       # Static assets & media
│   │   ├── components/   # Modular UI components
│   │   │   ├── ui/           # Core primitives (Logo, Button, Avatar, Card, Skeleton, Chip)
│   │   │   ├── layout/       # Layout components (Navbar, Footer)
│   │   │   ├── feed/         # Feed components (PostCard, Sidebar, CreatePostModal)
│   │   │   ├── notifications/# Notification items & components
│   │   │   └── profile/      # Profile header & components
│   │   ├── config/       # Brand configuration (single source of truth)
│   │   ├── hooks/        # Custom React hooks
│   │   ├── lib/          # Helper utilities
│   │   ├── mock/         # Mock data
│   │   ├── pages/        # Route pages
│   │   └── store/        # Zustand state stores
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── jsconfig.json
├── backend/           # Express + MongoDB API (to be built)
│   └── README.md
├── docs/              # Documentation and specifications
│   └── design/        # Design reference mockups & assets
├── .gitignore         # Monorepo git ignore rules
└── README.md          # Monorepo documentation
```

## 🚀 Getting Started

To run the frontend development server:

```bash
cd frontend && npm install && npm run dev
```
