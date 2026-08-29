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
import { DataDiscoveryPage } from '@/pages/DataDiscoveryPage';
import { DataSourcesPage } from '@/pages/DataSourcesPage';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ConsentProvider } from '@/contexts/ConsentContext';
import { RawDataProvider } from '@/contexts/RawDataContext';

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

/* ─── Protected Route ────────────────────────────────────────── */

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-cl-bg flex items-center justify-center text-cl-text-secondary">Loading CarbonLens...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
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
            className="flex-1 min-w-0 w-full overflow-x-hidden"
          >
            <ErrorBoundary>
              <PageTransition>
                <Routes>
                  <Route path={APP_ROUTES.DASHBOARD} element={<DashboardPage />} />
                  <Route path={APP_ROUTES.CONNECT} element={<DataDiscoveryPage />} />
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
    <AuthProvider>
      <ConsentProvider>
        <RawDataProvider>
          <DataSourceProvider>
            <Routes>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>
              <Route
                path="*"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </DataSourceProvider>
        </RawDataProvider>
      </ConsentProvider>
    </AuthProvider>
  );
}

export default App;
