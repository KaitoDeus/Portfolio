# Claude AI Guidelines - Portfolio Vo Anh Khai (Kaito)

This file provides architectural context, coding standards, commands, security rules, and component conventions for AI assistants and contributors working on this codebase.

---

## 1. Project Overview & Tech Stack

- **Framework**: Next.js 15.5+ (App Router, Server Components + Client Components)
- **Language**: TypeScript 5.9+ (Strict Mode)
- **Styling**: Tailwind CSS v4 + `@tailwindcss/postcss` + Theme Tokens
- **UI Components**: Radix UI primitives, Lucide React, React Icons (Si, Di, Fa)
- **3D & Animations**: Three.js (WebGL), Framer Motion 12, CSS 3D Perspective Stage, Full HD Background Video
- **Database & Cache**: Upstash Redis (`@upstash/redis`) with local JSON fallback
- **AI Integration**: Google Gemini 3.8 Flash (with automatic fallback to `gemini-2.5-flash` / `gemini-flash-latest`) via Server Route Handler (`/api/chat`)
- **Security**: HMAC-SHA256 session cookie tokens, Next.js Edge Middleware, IP Rate-limiting
- **Architecture**: Clean Architecture (Core / Shared / Components / Sections / App)

---

## 2. Common Commands

```bash
# Development server with Turbopack (http://localhost:3000)
npm run dev

# Development server with Webpack fallback
npm run dev:webpack

# Production build
npm run build

# Production server
npm run start

# Linting
npm run lint
```

---

## 3. Directory Structure & Conventions

```text
src/
├── app/                  # Next.js App Router (Layout, Page, Global CSS, API Routes)
│   ├── (routes)/         # Portfolio views (/, /about, /skills, /projects, /contact)
│   ├── 403/, forbidden/  # Branded 403 Forbidden error routes
│   ├── server-error/     # Branded 500 Internal Server Error route + error.tsx / global-error.tsx
│   ├── not-found.tsx     # Branded 404 Not Found error page
│   ├── admin/            # Protected Admin Dashboard & Security Login Gate
│   ├── api/
│   │   ├── admin/        # Portfolio live mutation & upload endpoints
│   │   ├── analytics/    # Unique visitor analytics API (/api/analytics/views)
│   │   ├── auth/         # Login, logout, session check, audit logs
│   │   └── chat/         # Server-side Gemini AI Chat Route Handler
│   ├── globals.css       # Tailwind CSS v4 design tokens & theme classes
│   ├── layout.tsx        # Root Layout with Font & SEO Metadata
│   └── page.tsx          # Root Page assembling MainLayout and Sections
├── components/           # Reusable UI building blocks
│   ├── common/           # CustomCursor, ErrorStatePage, InteractiveParticles, PageHeader, Pagination, Section, ViewCounter
│   ├── layout/           # MainLayout, CosmicBackground, ThreeTransitionCanvas, Horizontal3DStage, IntroPreloader, Header, Footer
│   └── ui/               # Badge, Button, Card, Input, Textarea, Separator
├── core/                 # Domain logic and data layer (Clean Architecture)
│   ├── config/           # AI system prompt & configuration constants (aiConfig.ts)
│   ├── data/             # portfolioData.json, portfolioData.ts, analytics.json, security_logs.json
│   ├── models/           # TypeScript interfaces & types (PortfolioModels.ts)
│   └── services/         # Services (PortfolioService Singleton, ChatService)
├── sections/             # Landscape-oriented horizontal sections (Home, About, Skills, Projects, Contact)
├── shared/               # Global utilities, context, and custom hooks
│   ├── context/          # Portfolio3DContext (activeIndex, history sync, Zen mode UI toggle)
│   ├── hooks/            # Custom hooks (usePageTitle, usePagination, useProjects)
│   └── lib/              # Utility functions (analytics.ts, auth.ts, devicon.ts, utils.ts)
└── assets/               # Static images, logos, avatars, certs
public/
└── Vo_Anh_Khai_CV.pdf    # Canonical 2-page A4 CV PDF served at /Vo_Anh_Khai_CV.pdf
```

---

## 4. Key Rules & Coding Standards

### Architecture & Patterns
- **Single Source of Truth**: All portfolio profile information (projects, skills, career, education, certs) is managed in `src/core/data/portfolioData.ts` and accessed through `PortfolioService.getInstance()`.
- **Server vs Client Components**:
  - Keep `layout.tsx` and static wrappers as Server Components whenever possible.
  - Add `'use client'` directive to interactive components (Framer Motion, Canvas, Hooks, Event listeners).
- **Next.js 15 App Router Suspense Rule**:
  - Any client component using `useSearchParams()` (e.g. `src/app/admin/login/page.tsx`) must be wrapped in a `<React.Suspense fallback={...}>` boundary to prevent prerender bailout during `next build`.
- **Images**: Use `getImageSrc(img)` from `@/shared/lib/utils` when dealing with imported static images (`StaticImageData`) in custom `<img>` tags.

### Analytics & Visitor Deduplication
- **Dual-Engine Pattern** in `src/shared/lib/analytics.ts`:
  - When `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` & `KV_REST_API_TOKEN`) exist, it uses Upstash Redis atomic `SET portfolio:ip:<hash> 1 NX EX 86400` + `INCR portfolio:unique_visitors`.
  - Otherwise, it smoothly falls back to local file storage (`src/core/data/analytics.json`).
  - IP addresses are always hashed with SHA-256 for privacy.

### Security & Authentication
- **Edge Middleware**: Protected routes under `/admin` are guarded by `middleware.ts`. Unauthorized requests are redirected to `/admin/login`.
- **HMAC-SHA256 Token Signing**: Admin session tokens are signed using the Web Crypto API with `ADMIN_SESSION_SECRET`.
- **Rate-Limiting**: IP-based rate limiting in `src/shared/lib/auth.ts` limits failed attempts to 5, then temporarily locks out the IP for 15 minutes.
- **Never expose sensitive keys**: Gemini API keys, Admin passwords, and Redis tokens must never be exposed to client-side bundles or committed to git.

### Styling, 3D Layering & Design System
- **Root Z-Index Layer Order** in `MainLayout.tsx`:
  - `CosmicBackground` (`z-0`): 1080p looping MP4 + animated WebP/GIF fallback.
  - `ThreeTransitionCanvas` (`z-10`): Custom GLSL soft circular bokeh shader (`580` particles across 3 optical depth tiers), perspective depth grid, and 3D wireframe landmarks strictly behind all UI cards.
  - `<main>` (`z-20`): Horizontal 3D perspective stage (`Horizontal3DStage.tsx`) and landscape sections.
  - Floating Controls (`z-40`/`z-50`): Top-right Zen Eye toggle + Theme Switcher, Desktop bottom slide rail, Mobile bottom nav.
  - `IntroPreloader` (`z-[99990]`): Full-screen orbital bokeh loading curtain with click/`Esc` skip and `kaito:intro-done` completion event.
  - `CustomCursor` (`z-[999999]`): Desktop Framer Motion spring pointer overlay (`mix-blend-mode: difference`, `[data-cursor-text]` pill morphing, native OS cursor preserved).
- **CV Synchronization**: When updating candidate projects, timeline, or CV formatting, keep `Vo_Anh_Khai_CV.docx`, `public/Vo_Anh_Khai_CV.pdf`, and `src/core/data/portfolioData.json` aligned (strictly max 2 A4 pages, Times New Roman, `2×2` borderless tables, reverse-chronological projects).
- Use semantic Tailwind tokens defined in `src/app/globals.css` (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `text-muted-foreground`).
- Support both Light and Dark themes seamlessly.
- Use `cn()` helper from `@/shared/lib/utils` for conditional class joining with `clsx` and `tailwind-merge`.
- Never use inline style hacks when Tailwind utility classes or theme variables are available.

### Git Workflow (Auto Commit & Push)
- **Always commit and push after completing a task with changes**: Whenever a task modifies code, assets, or documentation and passes verification (`npm run lint`, `npx tsc --noEmit`, and `npm run build` when applicable), stage the intended files, create a concise Conventional Commit message (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `chore:`), and push directly to `origin/main`.
- **Exclusions**: Never stage `.env*`, `*.pem`, temporary scratch files, `src/core/data/analytics.json`, or root temporary CV copies (`Vo_Anh_Khai_CV.docx`, `Vo_Anh_Khai_CV.pdf`).
