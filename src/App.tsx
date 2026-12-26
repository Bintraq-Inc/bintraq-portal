import type { ReactElement } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AdminShell } from '@/components/layout/AdminShell';
import { RequireAuth, RequirePermission, RequireRole } from '@/components/layout/RouteGuards';
import { AuthProvider } from '@/contexts/AuthProvider';
import { ToastProvider } from '@/contexts/ToastProvider';
import { useAuth } from '@/hooks/useAuth';
import { ApplicationsPage } from '@/pages/ApplicationsPage';
import { BinLogsPage } from '@/pages/BinLogsPage';
import { CashierDashboardPage } from '@/pages/CashierDashboardPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DustbinsPage } from '@/pages/DustbinsPage';
import { FeedbackPage } from '@/pages/FeedbackPage';
import { LoginPage } from '@/pages/LoginPage';
import { MessagesPage } from '@/pages/MessagesPage';
import { MissedPickupsPage } from '@/pages/MissedPickupsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ScheduledPickupsPage } from '@/pages/ScheduledPickupsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { StaffDashboardPage } from '@/pages/StaffDashboardPage';
import { SubscriptionsPage } from '@/pages/SubscriptionsPage';
import { getRoleHomePage } from '@/utils/roleRouting';
import type { UserRole } from '@/types/Auth.types';

const OPERATIONS_ROLES: UserRole[] = ['super_admin', 'staff'];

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
                <Route path="/admin" element={<RootRedirect />} />
                <Route
                  path="/admin/dashboard"
                  element={
                    <RequireRole roles={['super_admin']}>
                      <DashboardPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/billing"
                  element={
                    <RequireRole roles={['super_admin', 'cashier']}>
                      <RequirePermission permission="billing.manage">
                        <CashierDashboardPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/operations"
                  element={
                    <RequireRole roles={['super_admin', 'staff']}>
                      <StaffDashboardPage />
                    </RequireRole>
                  }
                />
                <Route path="/admin/scheduled-waste" element={<ScheduledPickupsPage />} />
                <Route
                  path="/admin/missed-pickups"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <MissedPickupsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/subscriptions"
                  element={
                    <RequireRole roles={['super_admin', 'cashier']}>
                      <SubscriptionsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/applications"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <ApplicationsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/feedback"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <FeedbackPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/messages/scheduled"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <MessagesPage key="scheduled" messageType="scheduled" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/messages/missed-pickups"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <MessagesPage key="missed" messageType="missed" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/messages/applications"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <MessagesPage key="applications" messageType="dustbinapplication" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/messages/subscriptions"
                  element={
                    <RequireRole roles={['super_admin', 'cashier']}>
                      <MessagesPage key="subscription" messageType="subscription" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/dustbins"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <RequirePermission permission="monitoring.view">
                        <DustbinsPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/dustbin-logs"
                  element={
                    <RequireRole roles={OPERATIONS_ROLES}>
                      <RequirePermission permission="monitoring.view">
                        <BinLogsPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route path="/admin/settings" element={<SettingsPage />} />
                <Route path="/cashier" element={<RootRedirect />} />
                <Route
                  path="/cashier/billing"
                  element={
                    <RequireRole roles={['cashier']}>
                      <RequirePermission permission="billing.manage">
                        <CashierDashboardPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route
                  path="/cashier/scheduled-waste"
                  element={
                    <RequireRole roles={['cashier']}>
                      <ScheduledPickupsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/cashier/subscriptions"
                  element={
                    <RequireRole roles={['cashier']}>
                      <SubscriptionsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/cashier/messages/subscriptions"
                  element={
                    <RequireRole roles={['cashier']}>
                      <MessagesPage key="subscription-cashier" messageType="subscription" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/cashier/settings"
                  element={
                    <RequireRole roles={['cashier']}>
                      <SettingsPage />
                    </RequireRole>
                  }
                />
                <Route path="/staff" element={<RootRedirect />} />
                <Route
                  path="/staff/operations"
                  element={
                    <RequireRole roles={['staff']}>
                      <StaffDashboardPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/scheduled-waste"
                  element={
                    <RequireRole roles={['staff']}>
                      <ScheduledPickupsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/missed-pickups"
                  element={
                    <RequireRole roles={['staff']}>
                      <MissedPickupsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/applications"
                  element={
                    <RequireRole roles={['staff']}>
                      <ApplicationsPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/feedback"
                  element={
                    <RequireRole roles={['staff']}>
                      <FeedbackPage />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/messages/scheduled"
                  element={
                    <RequireRole roles={['staff']}>
                      <MessagesPage key="scheduled-staff" messageType="scheduled" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/messages/missed-pickups"
                  element={
                    <RequireRole roles={['staff']}>
                      <MessagesPage key="missed-staff" messageType="missed" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/messages/applications"
                  element={
                    <RequireRole roles={['staff']}>
                      <MessagesPage key="applications-staff" messageType="dustbinapplication" />
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/dustbins"
                  element={
                    <RequireRole roles={['staff']}>
                      <RequirePermission permission="monitoring.view">
                        <DustbinsPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/dustbin-logs"
                  element={
                    <RequireRole roles={['staff']}>
                      <RequirePermission permission="monitoring.view">
                        <BinLogsPage />
                      </RequirePermission>
                    </RequireRole>
                  }
                />
                <Route
                  path="/staff/settings"
                  element={
                    <RequireRole roles={['staff']}>
                      <SettingsPage />
                    </RequireRole>
                  }
                />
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
