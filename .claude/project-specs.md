# Project Specifications - kaitodeus Portfolio

Comprehensive technical specifications and domain models for the kaitodeus portfolio application.

---

## 1. Domain Model & Data Architecture

The project strictly follows the **Single Source of Truth** and **Clean Architecture** principles. All candidate data (projects, skills, career history, education, certifications, bio, and social links) is centralized in `src/core/data/portfolioData.ts` and strongly typed via `src/core/models/PortfolioModels.ts`.

### 1.1 Data Models (`src/core/models/PortfolioModels.ts`)
- **`IPersonalInfo`**: Personal background metadata (full name, date of birth, gender, location, career objective).
- **`IProject`**:
  - `id`: Unique identifier / slug.
  - `title`: Project display name.
  - `image`: Relative/static image import (`ImageSource` = `string | StaticImageData`).
  - `role`: Role title (e.g., Fullstack Web Developer, Desktop App Developer).
  - `link`: Live demo / production URL.
  - `githubLink`: Primary / frontend GitHub repository URL.
  - `backendGithubLink`: Optional secondary backend repository URL (used by merged projects such as `VinFast EV Platform`).
  - `status`: `'completed' | 'in-progress'`.
  - `technologies`: Array of technologies used (`string[]`).
  - `startDate`: Start date format (`YYYY-MM-DD`).
- **`ISkill`**:
  - `name`: Technology display name.
  - `icon`: Icon mapping key resolved via `iconMap` (`react-icons` or `lucide-react`).
  - `color`: Official HEX brand color.
  - `category`: `'core' | 'frontend' | 'backend' | 'database' | 'devops' | 'tools'`.
- **`ICertificate`**: Certifications & credentials (`title`, `image`, `rating`, `status`).
- **`ITimelineItem`**: Education history (`education`) and career timeline (`career`) with `year`, `title`, `location`, `subtitle`, `extra` (supports markdown links), `logo`, `details`.

---

## 2. Component & Section Specifications

### 2.1 Navigation, Spatial Stage & Overlays
- **Floating Header & Navigation (`src/components/layout/Header.tsx`, `Horizontal3DStage.tsx`)**: Top-right Zen Mode (`Eye`/`EyeOff`) and Theme Switcher buttons, desktop bottom progress rail (`Home`, `About`, `Skills`, `Projects`, `Contact`), and mobile bottom navigation dock. Supports mouse wheel scrolling, keyboard arrows, and touch swipes via `Portfolio3DContext`.
- **Theme Synchronization**: Persisted in `localStorage` (`'light' | 'dark'`) synced with `.dark` CSS class on `document.documentElement` via `useSyncExternalStore`.
- **Orbital Intro Preloader (`src/components/layout/IntroPreloader.tsx`)**: Full-screen loading veil synchronized with `document.fonts.ready` & `document.readyState`, dismissing into Hero while firing `kaito:intro-done`.
- **Morphing Custom Cursor (`src/components/common/CustomCursor.tsx`)**: `mix-blend-mode: difference` spring-tracked circle (`16px` -> `32px` -> `[data-cursor-text]` pill) leaving the native OS pointer visible.

### 2.2 Hero Section (`src/sections/Home/HomePage.tsx`)
- **Single-Role Typewriter Effect**: Continuously types, holds, erases, and re-types `Software Developer` (`HERO_ROLE`).
- **Kinetic Metrics Trio**: Replaces static CTA buttons with three continuously rolling `+` stat counters (`Projects Built`, `Tech Stack`, `Certificates`) dynamically read from `portfolioService.getRawData()`.
- **Visitor Counter & Scroll Cue**: Unique visitor badge (`ViewCounter`) and desktop glide cue navigating to `/about`.

### 2.3 About Section (`src/sections/About/AboutPage.tsx`)
- High-resolution clickable portrait opening an animated zoom lightbox modal (`CertModal`).
- Info cards: Personal Details, Career Goals (Short-term & Long-term, concise prose), and Hobbies with dynamic Lucide icons.
- **Certificates Viewer (`CertModal`)**: Clickable certificate thumbnails launching an animated Framer Motion zoom modal.
- **Timeline Cards (`TimelineCard`)**: Tabbed `Work` / `Edu` switcher displaying `FPT Software` (`AI for Coding` — Project `AIPSO`), `Jollibee`, `HEART of CLASSY`, `TELI Viettel`, and `UTH` / `Ho Chi Minh Vocational College` education entries with markdown link parsing.

### 2.4 Skills Section (`src/sections/Skills/SkillsPage.tsx`)
- **Terminal Simulator**: Simulated terminal typing `$ status --profile kaito` alongside category filter pills (`All Stack`, `Core / 3D`, `Frontend`, `Backend`, `Database`, `DevOps`, `Tools`) and search.
- **Devicon Icon Matrix**: Resolves crisp official SVG icons via `src/shared/lib/devicon.ts` with letter-monogram fallback on error.

### 2.5 Projects Section (`src/sections/Projects/ProjectsPage.tsx`)
- **Category Filter Tabs**: Filters by `All Projects`, `Unity Games` (`unity | 3d | simulator`), `Web Apps` (`/\bweb\b/ | react | next.js | ecommerce | e-commerce | .net | asp.net`), `Mobile` (`android | kotlin | mobile`), and `AI & Algorithms` (`/\bai\b/ | python | algorithm | puzzle`), plus live search and `Newest` / `Oldest` sort.
- **Pagination**: 3 projects per page animated horizontally via Framer Motion.
- **Project Cards**: Clean cover thumbnails (special centered framing for mobile portrait `HabitFlow`), concise technology pills, 1-or-2 GitHub buttons (`Source Code` / `FE Code` + `BE Code`), and `Live Demo` / `Get Installer` action.

### 2.6 Contact, CV Viewer & AI Chatbot (`src/sections/Contact/ContactPage.tsx`)
- Direct contact cards (Email, Phone/Zalo with clipboard copy, Location).
- **Online Presence & CV Button**: Horizontal action pills (`LinkedIn`, `GitHub`, `Mail`, and **`CV`** linking directly to `/Vo_Anh_Khai_CV.pdf` in a new browser tab/window with `data-cursor-text="Open PDF"`).
- **AI Chat Assistant**: Powered by Google Gemini 3.8 Flash (`gemini-2.5-flash` / `gemini-flash-latest` fallback) via `/api/chat`, grounded with live data from `portfolioData.ts` (including FPT Software `AIPSO` and UTH `GPA: 3.22`).

### 2.7 Branded Error States (`ErrorStatePage.tsx`)
- Reusable glassmorphism error pages at `/403` (`/forbidden`), `/404` (`not-found.tsx`), and `/500` (`/server-error`, `error.tsx`, `global-error.tsx`).

### 2.8 Local Admin CMS Dashboard (`src/app/admin/page.tsx`)
- **Visual Interface**: Full CRUD dashboard for Projects, Skills, Education/Career Timeline, Certificates, and Profile Info.
- **File-based Persistence**: Calls `PUT /api/admin/portfolio` to write formatted updates directly to `src/core/data/portfolioData.json`.
- **Git Push Assistant**: Built-in 1-click clipboard helper for `git add . && git commit -m "..." && git push`.
- **Production Guard**: Updates are locked in production (`process.env.NODE_ENV === 'production'`).

---

## 3. Server Route Handler API Specifications

1. **Font Optimization**: Powered by `next/font/google` (Montserrat) loaded at build-time to eliminate render-blocking external requests.
2. **Metadata API**: Complete Open Graph, Twitter Cards, Canonical URLs, and Favicon declarations in `src/app/layout.tsx`.
3. **Hydration Warning Safety**: Root `<body suppressHydrationWarning>` prevents layout crashes caused by browser extensions injecting unexpected DOM attributes (e.g., Grammarly, DarkReader).
