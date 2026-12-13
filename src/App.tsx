import type { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AdminShell } from '@/components/layout/AdminShell';
import { RequireAuth, RequirePermission } from '@/components/layout/RouteGuards';
import { AuthProvider } from '@/contexts/AuthProvider';
import { ToastProvider } from '@/contexts/ToastProvider';
import { useAuth } from '@/hooks/useAuth';
import { ApplicationsPage } from '@/pages/ApplicationsPage';
import { BinLogsPage } from '@/pages/BinLogsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DustbinsPage } from '@/pages/DustbinsPage';
import { FeedbackPage } from '@/pages/FeedbackPage';
import { LoginPage } from '@/pages/LoginPage';
import { MessagesPage } from '@/pages/MessagesPage';
import { MissedPickupsPage } from '@/pages/MissedPickupsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ScheduledPickupsPage } from '@/pages/ScheduledPickupsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SubscriptionsPage } from '@/pages/SubscriptionsPage';
import { getRoleHomePage } from '@/utils/roleRouting';

function RootRedirect(): ReactElement {
  const { user } = useAuth();
  return <Navigate to={user ? getRoleHomePage(user.role) : '/login'} replace />;
}

function App(): ReactElement {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RootRedirect />} />
            <Route element={<RequireAuth />}>
              <Route element={<AdminShell />}>
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                <Route path="/admin/scheduled-waste" element={<ScheduledPickupsPage />} />
                <Route path="/admin/missed-pickups" element={<MissedPickupsPage />} />
                <Route path="/admin/subscriptions" element={<SubscriptionsPage />} />
                <Route path="/admin/applications" element={<ApplicationsPage />} />
                <Route path="/admin/feedback" element={<FeedbackPage />} />
                <Route
                  path="/admin/messages/scheduled"
                  element={<MessagesPage key="scheduled" messageType="scheduled" />}
                />
                <Route
                  path="/admin/messages/missed-pickups"
                  element={<MessagesPage key="missed" messageType="missed" />}
                />
                <Route
                  path="/admin/messages/subscriptions"
                  element={<MessagesPage key="subscription" messageType="subscription" />}
                />
                <Route
                  path="/admin/dustbins"
                  element={
                    <RequirePermission permission="monitoring.view">
                      <DustbinsPage />
                    </RequirePermission>
                  }
                />
                <Route
                  path="/admin/dustbin-logs"
                  element={
                    <RequirePermission permission="monitoring.view">
                      <BinLogsPage />
                    </RequirePermission>
                  }
                />
                <Route path="/admin/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
