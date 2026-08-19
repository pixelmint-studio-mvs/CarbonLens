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

## Newly Implemented Features (Phase: Layout Repair)
- Fixed structural CSS layout issues by introducing a proper CSS Grid app shell.
- Converted sidebar from `fixed` to `sticky` positioning, integrating it into the document flow.
- Added a robust z-index hierarchy system.
- Ensured container constraints (`min-width: 0`) to prevent charts and cards from causing horizontal overflow.
- Resolved TypeScript build errors related to Vite config and `useRef`.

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
│   ├── config/      # Application configurations (e.g., routes)
│   ├── data/        # Mock data for dashboard, users, and activities
│   ├── hooks/       # Custom React hooks (e.g., use-count-up)
│   ├── lib/         # Utility functions
│   ├── pages/       # Main view components (Dashboard, Insights, etc.)
│   ├── services/    # Data fetching logic (currently stubbed)
│   ├── types/       # TypeScript interfaces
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
