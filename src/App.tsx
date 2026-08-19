import { useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from '@/components/navigation/Sidebar';
import { Topbar } from '@/components/navigation/Topbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { PageTransition } from '@/components/shared/PageTransition';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { APP_ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';
import { DataSourceProvider } from '@/context/DataSourceContext';

import { DashboardPage } from '@/pages/DashboardPage';
import { ConsentPage } from '@/pages/ConsentPage';
import { DataSourcesPage } from '@/pages/DataSourcesPage';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';

/* ─── Sidebar Context ────────────────────────────────────────── */

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

/* ─── App Layout ─────────────────────────────────────────────── */

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      {/* Skip to content — a11y */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {/*
        APP SHELL — CSS Grid
        Desktop: [sidebar-width] [1fr main]
        Mobile:  single column (sidebar hidden)
      */}
      <div
        className={cn(
          'app-shell min-h-screen bg-cl-bg',
          'md:grid transition-[grid-template-columns] duration-300 ease-out',
          collapsed
            ? 'md:grid-cols-[68px_minmax(0,1fr)]'
            : 'md:grid-cols-[260px_minmax(0,1fr)]'
        )}
      >
        {/* Sidebar — grid column on desktop, hidden on mobile */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Main Layout — fills remaining grid column */}
        <div className="flex flex-col min-h-screen min-w-0">
          <Topbar />

          <main
            id="main-content"
            className="flex-1 min-w-0 w-full px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6"
          >
            <div className="w-full max-w-[1400px] mx-auto">
              <ErrorBoundary>
                <PageTransition>
                  <Routes>
                    <Route path={APP_ROUTES.DASHBOARD} element={<DashboardPage />} />
                    <Route path={APP_ROUTES.CONNECT} element={<ConsentPage />} />
                    <Route path={APP_ROUTES.DATA_SOURCES} element={<DataSourcesPage />} />
                    <Route path={APP_ROUTES.ACTIVITIES} element={<ActivitiesPage />} />
                    <Route path={APP_ROUTES.INSIGHTS} element={<InsightsPage />} />
                    <Route path={APP_ROUTES.RECOMMENDATIONS} element={<RecommendationsPage />} />
                    <Route path={APP_ROUTES.GOALS} element={<GoalsPage />} />
                    <Route path={APP_ROUTES.COMMUNITY} element={<CommunityPage />} />
                    <Route path={APP_ROUTES.PROFILE} element={<ProfilePage />} />
                    <Route path={APP_ROUTES.SETTINGS} element={<SettingsPage />} />

                    {/* Default redirect */}
                    <Route path="/" element={<Navigate to={APP_ROUTES.DASHBOARD} replace />} />
                    <Route path="/app" element={<Navigate to={APP_ROUTES.DASHBOARD} replace />} />
                    <Route path="*" element={<Navigate to={APP_ROUTES.DASHBOARD} replace />} />
                  </Routes>
                </PageTransition>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile bottom nav — outside grid, fixed to bottom */}
      <div className="md:hidden">
        <MobileNav />
      </div>
    </SidebarContext.Provider>
  );
}

function App() {
  return (
    <DataSourceProvider>
      <AppLayout />
    </DataSourceProvider>
  );
}

export default App;
