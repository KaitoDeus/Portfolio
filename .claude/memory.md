# Claude AI Project Memory - kaitodeus Portfolio

Persistent project memory, architectural decisions, resolved issues, and development context for AI assistants.

---

## 1. Project Context & Evolution History

- **Origin**: Initially developed as a Single Page Application (SPA) utilizing **Vite + React 19 + TypeScript + Tailwind CSS v4 + react-router-dom**.
- **Next.js Migration**: Completely refactored into **Next.js 15 (App Router)**.
- **Core Motivation**:
  1. Secure Gemini AI API keys on the server instead of exposing them in client-side bundles.
  2. Implement native Next.js Server-Side SEO via Metadata API & Google Font optimization (`next/font/google`).
  3. Retain Clean Architecture, rapid static pre-rendering, and fluid micro-animations.

---

## 2. Key Architectural Decisions & Rationale

| Decision | Rationale & Trade-offs |
| :--- | :--- |
| **`src/sections` instead of `src/pages`** | Next.js automatically treats `src/pages` as Pages Router files, causing build-time type collisions with App Router (`src/app`). Grouping views under `src/sections` cleanly separates page sections from routing infrastructure. |
| **Server Route Handler (`/api/chat`)** | Ensures `GEMINI_API_KEY` remains strictly confidential on the backend, preventing unauthorized client-side quota theft. |
| **Local Admin CMS (`/admin`) & File Persistence** | Provides a visual GUI on local environment to CRUD portfolio data. Saves changes directly to `portfolioData.json` using Node.js `fs/promises`. Deploying to production simply requires `git commit` and `git push`. |
| **`useSyncExternalStore` for Theme State** | React 19 introduces strict ESLint checks (`react-hooks/set-state-in-effect`) against calling `setState` inside mounting effects. `useSyncExternalStore` provides a rock-solid, hydration-safe bridge between DOM `.dark` class, `localStorage`, and React components with 0 cascading renders. |
| **`suppressHydrationWarning` on `<body>`** | Third-party browser extensions (e.g., Grammarly injecting `data-new-gr-c-s-check-loaded`, Dark Reader) mutate `<body>` attributes before hydration completes. Adding this flag suppresses spurious mismatch warnings. |
| **Type-Safe `getImageSrc` Utility** | Next.js static asset imports return `StaticImageData` (`{ src, width, height }`), whereas remote or public assets are string URLs. The `getImageSrc` utility seamlessly resolves both formats. |
| **Custom GLSL Soft Bokeh Shader (`ThreeTransitionCanvas`)** | `THREE.PointsMaterial` renders hard pixel squares without textures. Replaced with a custom `ShaderMaterial` (`gl_PointCoord` radial Gaussian + smoothstep feather, `580` particles across 3 depth tiers, Dark `AdditiveBlending` / Light `NormalBlending`, near/far fade, GPU drift). |
| **Mix-Blend Morphing Cursor (`CustomCursor`)** | Uses Framer Motion `useMotionValue` + `useSpring` (`stiffness: 180`, `damping: 18`) with `mix-blend-mode: difference` and `[data-cursor-text]` pill labels while preserving the native OS cursor (never set global `cursor: none`). |
| **Word-Boundary Project Filtering (`ProjectsPage`)** | Substring `.includes('web')` falsely matched `WebGL` (`JoyChick 95`) and `.includes('ai')` falsely matched `Tailwind` (`HEART of CLASSY`). Use `/\bweb\b/` and `/\bai\b/` word-boundary matching. |
| **Candidate & CV Single Source Sync** | Candidate profile spans `portfolioData.json`, `Vo_Anh_Khai_CV.docx`, and `public/Vo_Anh_Khai_CV.pdf`. CV is strictly max 2 A4 pages, Times New Roman, `2×2` borderless header tables (`#243B67` navy dates, `#4B5563` non-bold row-2 metadata, `#1D4ED8` non-underlined bold links), reverse-chronological projects. |

---

## 3. Resolved Issues, Candidate Context & Gotchas

1. **Next.js `PagesPageConfig` Build Collision**:
   - *Problem*: Coexistence of `src/pages` alongside `src/app` caused Next.js to treat components as Pages Router endpoints.
   - *Solution*: Renamed `src/pages/` to `src/sections/` and adjusted all import specifiers.

2. **ESLint `react-hooks/set-state-in-effect` Error**:
   - *Problem*: Synchronous `setMounted(true)`, `setTheme(...)`, or `setCount(value)` calls directly inside `useEffect`.
   - *Solution*: Use `useSyncExternalStore` for external DOM/theme snapshots and initialize state cleanly so `useEffect` only updates inside async/`requestAnimationFrame` callbacks.

3. **Hydration Attribute Mismatch from Browser Extensions**:
   - *Problem*: Grammarly injecting `data-new-gr-c-s-check-loaded="14.1320.0"` into `<body>`.
   - *Solution*: Added `suppressHydrationWarning` to the root `<body>` in `src/app/layout.tsx`.

4. **Windows Host `prefers-reduced-motion` Freezing Explicit Showcase Animations**:
   - *Problem*: When Windows disables OS animation effects, headless/browser `prefers-reduced-motion: reduce` returns `true` and froze `TypingRoleText` and `RollingStatText` on `/`.
   - *Solution*: Keep showcase kinetic text animations running (synced cleanly via `kaito:intro-done`), while respecting reduced motion on heavy WebGL parallax/orbital motion.

5. **Windows Avast SSL Inspection (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`)**:
   - *Gotcha*: Node/npm commands hitting external HTTPS registries or Google Fonts fail unless `NODE_EXTRA_CA_CERTS` points to the Avast root CA PEM file.

6. **Confirmed Candidate Facts (Do Not Drift)**:
   - **FPT Software (`Oct. 2026 – Present` on web / `Oct. 2026 – Jan. 2027` on CV)**: `AI for Coding (Tech Incubator Program)`, Remote (Online), Project **`AIPSO` (`AI-driven Project Scaffolding Orchestrator`)** ([`Congtai308/AI-Driven_Project-Scaffolding_HKDN`](https://github.com/Congtai308/AI-Driven_Project-Scaffolding_HKDN)), certified via `FPT Talent Assessment` (Aug 2026); Vo Anh Khai owns P3 Scaffold, Harness & Validator modules (`TypeScript`, `React`, `NestJS`, `Prisma`, `PostgreSQL`, `Docker`, `Zod`).
   - **Education**: UTH Bachelor of IT (`Sep. 2023 – Present`, `GPA: 3.22 (Very Good)`, `English B2`); Ho Chi Minh Vocational College (`Aug. 2020 – Jul. 2022`, `Top Graduated`).
   - **Projects & Team Sizes (12 web projects; 5 featured on 1-page CV reverse-chronologically)**: `BikeMatch - Traffic Puzzle` (Dec. 2026, TypeScript/Canvas 2D/Three.js/Supabase/BFS Solver), `JoyChick 95` (Nov. 2026–Present, Unity 2D/C#/URP/WebGL, Team: 1), `NET-Tutos` (Sep.–Nov. 2026, .NET 10/C# 14 Microservices, Team: 1), `VinFast EV Platform` (FE+BE), `HEART of CLASSY` (Freelance Next.js 15/Sanity), `HabitFlow` (Jul.–Aug. 2026, Team: 6), `Vietnam B2 Driving Simulator` (May–Aug. 2026, Team: 4), `8-Puzzle AI Solver` (Apr. 2026, Team: 5), `TELI Viettel` (Mar. 2026), `Photo-Palette`, `NeoShop` (Jan.–Apr. 2026, Team: 1), `Game Caro`.

7. **Tailwind CSS v4 Configuration in Next.js 15**:
   - *Setup*: Configured `@tailwindcss/postcss` in `postcss.config.mjs` and `@import "tailwindcss";` in `src/app/globals.css`.

---

## 4. Coding Standards & Conventions

- **Language of Communication**: English for project documentation, configs, and technical specs.
- **TypeScript**: Strict mode enabled, explicit type definitions, zero `any` usage (`ImageSource = string | StaticImageData`).
- **Styling**: Utilize semantic Tailwind CSS color tokens (`bg-background`, `text-foreground`, `bg-card`, `border-border`) declared in `globals.css`.
- **Git Commits**: Follow Conventional Commits convention (`feat:`, `fix:`, `refactor:`, `docs:`, `build:`).
- **Clean Architecture Hierarchy**:
  - `src/core/`: Business domain models, static data, singleton services.
  - `src/shared/`: Shared custom hooks, utilities (`utils.ts`).
  - `src/components/`: Reusable UI building blocks, layout containers, canvas background.
  - `src/sections/`: Primary portfolio sections.
  - `src/app/`: Next.js App Router (Layouts, Pages, Global Styles, API Route Handlers).
