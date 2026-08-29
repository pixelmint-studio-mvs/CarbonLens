import {
  LayoutDashboard,
  Activity,
  Lightbulb,
  Target,
  Users,
  User,
  Settings,
  Sparkles,
  Database,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface RouteConfig {
  path: string;
  label: string;
  icon: LucideIcon;
  group?: string;
}

export const APP_ROUTES = {
  // Public
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ONBOARDING: '/onboarding',

  // App
  DASHBOARD: '/app/dashboard',
  CONNECT: '/app/connect',
  DATA_SOURCES: '/app/sources',
  ACTIVITIES: '/app/activities',
  INSIGHTS: '/app/insights',
  RECOMMENDATIONS: '/app/recommendations',
  GOALS: '/app/goals',
  COMMUNITY: '/app/community',
  PROFILE: '/app/profile',
  SETTINGS: '/app/settings',
} as const;

/** Sidebar navigation items grouped by section */
export const SIDEBAR_NAV: RouteConfig[] = [
  { path: APP_ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard, group: 'OVERVIEW' },
  { path: APP_ROUTES.CONNECT, label: 'Connect Data', icon: Sparkles, group: 'MY DATA' },
  { path: APP_ROUTES.DATA_SOURCES, label: 'Data Sources', icon: Database, group: 'MY DATA' },
  { path: APP_ROUTES.ACTIVITIES, label: 'Activities', icon: Activity, group: 'MY DATA' },
  { path: APP_ROUTES.INSIGHTS, label: 'Insights', icon: Lightbulb, group: 'INSIGHTS' },
  { path: APP_ROUTES.RECOMMENDATIONS, label: 'Recommendations', icon: Sparkles, group: 'INSIGHTS' },
  { path: APP_ROUTES.GOALS, label: 'Goals', icon: Target, group: 'PROGRESS' },
  { path: APP_ROUTES.COMMUNITY, label: 'Community', icon: Users, group: 'COMMUNITY' },
  { path: APP_ROUTES.PROFILE, label: 'Profile', icon: User, group: 'ACCOUNT' },
  { path: APP_ROUTES.SETTINGS, label: 'Settings', icon: Settings, group: 'ACCOUNT' },
];

/** Bottom navigation items for mobile (max 5) */
export const MOBILE_NAV: RouteConfig[] = [
  { path: APP_ROUTES.DASHBOARD, label: 'Home', icon: LayoutDashboard },
  { path: APP_ROUTES.ACTIVITIES, label: 'Track', icon: Activity },
  { path: APP_ROUTES.INSIGHTS, label: 'Insights', icon: Lightbulb },
  { path: APP_ROUTES.GOALS, label: 'Goals', icon: Target },
  { path: APP_ROUTES.PROFILE, label: 'Profile', icon: User },
];
