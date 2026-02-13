import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/layout/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import OpRegistrationPage from './pages/dashboard/OpRegistrationPage';
import SlotManagementPage from './pages/dashboard/SlotManagementPage';
import AnalyticsPage from './pages/dashboard/AnalyticsPage';
import ExpiryMonitoringPage from './pages/dashboard/ExpiryMonitoringPage';
import OpCodeLookupPage from './pages/dashboard/OpCodeLookupPage';
import RequireAuth from './components/auth/RequireAuth';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LoginPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: () => (
    <RequireAuth>
      <DashboardLayout />
    </RequireAuth>
  ),
});

const overviewRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/',
  component: OverviewPage,
});

const opRegistrationRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/op-registration',
  component: OpRegistrationPage,
});

const opLookupRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/op-lookup',
  component: OpCodeLookupPage,
});

const slotManagementRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/slot-management',
  component: SlotManagementPage,
});

const analyticsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/analytics',
  component: AnalyticsPage,
});

const expiryMonitoringRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/expiry-monitoring',
  component: ExpiryMonitoringPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  dashboardRoute.addChildren([
    overviewRoute,
    opRegistrationRoute,
    opLookupRoute,
    slotManagementRoute,
    analyticsRoute,
    expiryMonitoringRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
