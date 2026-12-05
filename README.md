# Portfolio — Vo Anh Khai

A personal portfolio web application engineered to showcase software engineering work, game development projects, technical proficiencies, and professional journey. The application is designed with an arcade-minimalist aesthetic, featuring an interactive command terminal, integrated artificial intelligence assistant, and privacy-focused visitor analytics.

---

## Overview

This project serves as the central digital showcase for Vo Anh Khai (Kaito). It combines clean architecture principles with modern web standards to deliver a responsive, performant, and accessible experience across desktop and mobile devices.

The system emphasizes high code quality, strict TypeScript typing, optimized asset loading, and serverless edge compatibility.

---

## Core Capabilities

### 3D Spatial Horizontal Navigation
A custom Three.js WebGL spatial scene (`ThreeTransitionCanvas.tsx`) layered behind a CSS 3D perspective stage delivers smooth horizontal transitions across five landscape-oriented sections (`Home`, `About`, `Skills`, `Projects`, `Contact`) triggered by mouse wheel scrolling, keyboard arrows, touch swipes, or bottom slide controls.

### Intro Preloader, Custom Cursor & Hero Kinetics
- **Orbital Bokeh Intro (`IntroPreloader.tsx`)**: Smooth progress-synced initial splash overlay featuring an animated SVG `K` monogram orbit ring, theme-aware ambient glow, and click/`Esc` early dismissal.
- **Morphing Cursor (`CustomCursor.tsx`)**: Desktop-only Framer Motion spring pointer overlay using `mix-blend-mode: difference` and `[data-cursor-text]` contextual pill morphing without hiding the native OS cursor.
- **Kinetic Hero (`HomePage.tsx`)**: Continuous `Software Developer` typewriter headline paired with rolling `+` portfolio metrics (`Projects Built`, `Tech Stack`, `Certificates`) synced with intro exit.

### Landscape Section Design & Zen Mode
- **Widescreen-First Layouts**: Bento-grid profile overview (`About` with high-res avatar/certificate lightbox modals and `Work`/`Edu` switcher), split interactive terminal and icon matrix (`Skills` via Devicon CDN), 3-per-page paginated showcase (`Projects`, 11 builds across Unity 2D/3D, Full-Stack Web, Mobile, and AI), and split communication hub (`Contact` with direct `CV` PDF tab button and Gemini AI Q&A).
- **Full HD Ambient Layer & Zen Toggle**: Optimized 1080p looping background paired with a dedicated visibility toggle (`Eye` / `EyeOff`) that hides or restores all UI overlays and navigation.
- **Branded Error States**: Consistent glassmorphism error views for `/403` (`/forbidden`), `/404` (`not-found.tsx`), and `/500` (`/server-error`, `error.tsx`, `global-error.tsx`).

### Interactive Terminal System
A simulated terminal interface replicating retro-futuristic arcade operating system environments. It processes simulated diagnostic commands, renders real-time system specifications, and outlines development specializations.

### Contextual AI Assistant
An integrated AI chat module powered by Google Gemini with resilient model fallback. The assistant is contextualized with profile, project, and background data, allowing visitors to inquire about technical capabilities, career milestones, and project implementations via natural language.

### Verified Visitor Analytics
A serverless analytics engine that tracks unique visits using cryptographic IP hashing and deduplication. Repeated reloads and automated requests within a 24-hour window are filtered out, preserving metric accuracy without compromising visitor privacy.

### Visual Architecture & Design
- **Theme Synchronization**: Dual-mode (Light and Dark) architecture with persistent client-state hydration.
- **Three.js 3D Graphics**: Hardware-accelerated 3D soft circular Gaussian bokeh shader (`580` particles across 3 optical depth-of-field tiers with theme-adaptive `AdditiveBlending`/`NormalBlending`), perspective depth grid, and wireframe polyhedra responding dynamically to camera flight, `prefers-reduced-motion`, and pointer parallax.
- **Motion & Typography**: Hardware-accelerated transitions via Framer Motion paired with optimized Google Fonts delivery and viewport-adaptive typography scaling.

---

## Architecture & Design Patterns

The codebase is structured following Clean Architecture principles, ensuring decoupling between domain logic, data persistence, and presentation layers:

- **Core Layer**: Encapsulates business models, static data repositories, and core services. Manages state independently of UI frameworks.
- **Shared Layer**: Houses cross-cutting utilities, cryptographic helpers, and shared custom React hooks.
- **Components Layer**: Modular UI hierarchy composed of atomic elements, structural layouts, and composite widgets.
- **Application Layer**: Next.js App Router handling routing, server-rendered layouts, dynamic routes, and server-side Route Handlers.

---

## Technical Specifications

| Category | Specifications |
|---|---|
| **Core Framework** | Next.js (App Router, Server & Client Components) |
| **Language** | TypeScript (Strict Mode) |
| **User Interface** | React, Tailwind CSS, Radix UI Primitives, Lucide Icons |
| **Animation & Graphics** | Three.js (WebGL), Framer Motion, Full HD Video & Animated WebP |
| **AI Integration** | Google Gemini API (Server Route Handler) |
| **Data & Caching** | Upstash Redis (REST API), Structured JSON |
| **Documentation & CV Sync** | Synchronized 2-page A4 CV (`Vo_Anh_Khai_CV.docx` & `public/Vo_Anh_Khai_CV.pdf`) |

---

## Author

**Vo Anh Khai (Kaito)**
- Specialization: Software & Game Developer
- GitHub: [https://github.com/KaitoDeus](https://github.com/KaitoDeus)

---

## License

This project is licensed under the MIT License.

```text
MIT License

Copyright (c) 2026 Vo Anh Khai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
