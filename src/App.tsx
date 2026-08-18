import { useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from '@/components/navigation/Sidebar';
import { Topbar } from '@/components/navigation/Topbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { PageTransition } from '@/components/shared/PageTransition';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { APP_ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';

import { DashboardPage } from '@/pages/DashboardPage';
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
      <div className="min-h-screen bg-cl-bg">
        {/* Skip to content — a11y */}
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>

        {/* Desktop Sidebar — hidden on mobile via CSS, always rendered on md+ */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/*
          Main content wrapper.
          On desktop (md+), add left margin to account for the fixed sidebar.
          On mobile, no margin needed since there's no sidebar.
        */}
        <div
          id="app-main-wrapper"
          className={cn(
            'min-h-screen flex flex-col',
            'transition-[margin] duration-300 ease-out',
            collapsed ? 'md:ml-[68px]' : 'md:ml-[260px]'
          )}
        >
          <Topbar />

          <main
            id="main-content"
            className="flex-1 px-4 md:px-6 lg:px-8 py-6 pb-24 md:pb-6 max-w-[1400px] mx-auto w-full"
          >
              <ErrorBoundary>
                <PageTransition>
                  <Routes>
                    <Route path={APP_ROUTES.DASHBOARD} element={<DashboardPage />} />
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
            </main>
        </div>

        {/* Mobile bottom nav — visible only below md */}
        <div className="md:hidden">
          <MobileNav />
        </div>
      </div>
    </SidebarContext.Provider>
  );
}

function App() {
  return <AppLayout />;
}

export default App;
