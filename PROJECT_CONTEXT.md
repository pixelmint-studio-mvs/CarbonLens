# Project Overview
A Smart Cities Carbon Emissions Platform designed to allow individuals, organizations, and communities to estimate, monitor, and analyze carbon emissions based on daily activities such as transportation and energy consumption. It provides insights to encourage sustainable practices.

# Current Development Phase
Backend Integration.

# Completed Phases
### Phase 1: Layout Repair and Fixes
- Built a functional dashboard with interactive charts (Recharts) and animations (Framer Motion).
- Created visual components for Total Footprint, Carbon Score, Emission Breakdown, and Monthly Trends.
- Implemented AI-driven insight cards and sustainable recommendations UI.
- Developed a responsive navigation system with a desktop sidebar and a mobile bottom nav.
- Repaired the main application shell by transitioning to a robust CSS Grid architecture.
- Added a z-index hierarchy and enforced layout containment (`min-width: 0`) across views.

### Phase 2: Real-Time Data Intelligence + Mock API Ecosystem
- Implemented `DataProvider<T>` and simulated mock APIs with network delay for Parivahan, Electricity, Gas, and Identity.
- Created `DataSourceContext` to manage consent, connections, data syncing, and global state orchestration.
- Built a Carbon Intelligence Engine (`Normalizer`, `Calculator`, `ScoreEngine`, `PolicyEngine`) to deterministically compute CO₂e with full data provenance.
- Introduced the "Connect Your Data" Consent flow and a Data Sources management page.
- Upgraded the Dashboard with live data, a "What-If" simulator, Policy Status tracking, and a Calculation Provenance drawer.

# Current Architecture
- **Framework:** React 19 + TypeScript + Vite.
- **Styling:** Tailwind CSS (v4) + Vanilla CSS custom properties.
- **Routing:** React Router DOM (v7).
- **App Shell (`App.tsx`):** A CSS Grid layout where the sidebar and the main content are responsive sibling columns.
- **State Management:** React Context (e.g., `SidebarContext`) for global UI state; local state for component logic.
- **Data Layer:** Currently relies entirely on mock data defined in `src/data/`.

# Technology Stack
- React (v19)
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion (v13)
- Recharts
- Lucide React
- Oxlint

# Data Sources
- Mock datasets located in `src/data/` (e.g., `mock-user.ts`, `mock-dashboard.ts`, `mock-recommendations.ts`).
- No live backend, database, or external APIs are connected yet.

# Known Limitations
- Data is entirely mocked and hardcoded.
- Authentication mechanisms are UI placeholders only.
- Most sub-pages (Goals, Profile, Community, etc.) are placeholders.
- Carbon calculations are pre-calculated in the mock datasets rather than dynamically derived from individual inputs.

# Next Planned Phase

### Phase 3: Action Engine and Community Layer
- Implement interactive tracking forms for manual activity logging.
- Enable goal setting and progress monitoring over time.
- Develop the Community page with leaderboards and social features.

# Architecture Rules
- Keep frontend and backend responsibilities clear.
- Keep carbon calculation logic separate from UI.
- Keep APIs modular.
- Avoid unnecessary dependencies.
- Avoid giant components.
- Use reusable components (like `Card.tsx`, `Badge.tsx`).
- Do not break working features.
- Do not replace working architecture without a clear reason.
- Ensure all layouts correctly utilize the CSS Grid App Shell and avoid `position: fixed` or explicit margin offsets for the main content.
