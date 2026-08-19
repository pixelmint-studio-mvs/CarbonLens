# CarbonLens: Smart Cities Carbon Emissions Platform

## Project Overview
CarbonLens is a personal and community-focused carbon footprint tracker designed for smart cities. It allows individuals, organizations, and communities to estimate, monitor, and analyze their carbon emissions based on daily activities such as transportation, energy consumption, and waste management.

## Problem Statement
As urbanization increases, tracking and reducing carbon footprints at an individual and community level remains challenging. Most people lack visibility into how their daily activities impact the environment and what actionable steps they can take to reduce their emissions.

## Solution
CarbonLens provides a beautifully designed, intuitive platform where users can log their activities, view real-time emission analytics, and receive AI-generated recommendations to build sustainable habits.

## Current Features
- **Dashboard Overview:** Displays total footprint, carbon score, and key performance indicators.
- **Emission Breakdown:** Visualizes carbon emission sources (transportation, energy, waste, other).
- **Monthly Trends:** Tracks changes in carbon footprint over time.
- **Insights & Recommendations:** Provides personalized, AI-driven suggestions to lower emissions based on activity patterns.
- **UI/UX Layout:** A responsive, grid-based application shell with a sticky sidebar and contained content areas.

## Project Phases
- [✓] Phase 1: Layout Repair
- [✓] Phase 2: Real-Time Data Intelligence + Mock API Ecosystem
- [ ] Phase 3: Backend Integration (Planned)

## Newly Implemented Features (Phase 2: Real-Time Data Intelligence)
- Built a Mock API Ecosystem with `DataProvider<T>` interface and simulated network delays for deterministic demo environments.
- Created simulated API services: `identityService`, `parivahanService`, `electricityService`, and `gasService`.
- Developed a comprehensive Carbon Intelligence Engine featuring a `Normalizer`, deterministic `Calculator` with full provenance, `Score Engine`, and `Policy Engine`.
- Implemented `DataSourceContext` for centralized global state management, orchestrating connection sequences and live data syncs.
- Created the "Connect Your Data" Consent Page for users to authorize access to utility and mobility data.
- Built the "Connected Data Sources" dashboard for managing integrations, complete with an interactive Intelligence Timeline.
- Upgraded the main Dashboard with live data hooks, a What-If Simulator, Policy Status integration, and a "Why this number?" calculation provenance drawer.

## Technology Stack
- **Frontend Framework:** React 19, TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (v4), Vanilla CSS, `clsx`, `tailwind-merge`
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Charts:** Recharts
- **Linting:** Oxlint

## Project Structure
```
CarbonLens/
├── src/
│   ├── components/  # Reusable UI, Navigation, and Carbon-specific components
  ├── config/      # Application configurations (e.g., routes)
  ├── context/     # React Context providers (e.g., DataSourceContext)
  ├── data/        # Mock data for dashboard, users, and activities
  ├── engine/      # Core business logic: Calculators, Normalizers, Policy Engine
  ├── hooks/       # Custom React hooks (e.g., use-count-up)
  ├── lib/         # Utility functions
  ├── mocks/       # Deterministic mock data structures for API services
  ├── pages/       # Main view components (Dashboard, Insights, Consent, etc.)
  ├── services/    # Data fetching logic and simulated API services
  ├── types/       # TypeScript interfaces for carbon, identity, vehicle, etc.
│   ├── App.tsx      # Main application entry point and layout shell
│   ├── main.tsx     # React DOM render point
│   └── index.css    # Global CSS and Tailwind directives
```

## Installation Instructions
1. Clone the repository: `git clone https://github.com/pixelmint-studio-mvs/CarbonLens.git`
2. Navigate into the directory: `cd CarbonLens`
3. Install dependencies: `npm install`

## How to Run the Project
Start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

To build the project for production:
```bash
npm run build
```

## Usage Instructions
- Open the application and navigate to the Dashboard to see your carbon overview.
- Use the sidebar (on desktop) or bottom navigation (on mobile) to explore different sections like Activities, Insights, and Goals.
- The UI is fully responsive and will adapt to desktop, tablet, and mobile screens.

## Known Limitations
- **Mock Data:** The application currently relies on mock data files (`src/data/mock-*.ts`). There is no live backend or database connected.
- **Authentication:** Authentication is stubbed out and not functional yet.
- **Feature Completeness:** Some pages (like Activities, Goals, Community, Profile, Settings) are still placeholders or under development.

## Future Improvements
- Implement a real backend (e.g., Node.js/Express or Firebase) to store user data.
- Add OAuth authentication (Google, GitHub, etc.).
- Enable users to manually log new carbon activities.
- Integrate with external APIs for more accurate carbon emission calculations based on location.
- Expand community features for sharing progress and competing on leaderboards.
