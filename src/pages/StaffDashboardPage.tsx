import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, ClipboardList, MessageSquare, Truck } from 'lucide-react';

import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { BinFreshnessPanel, OpenMissedPanel, Panel } from '@/pages/DashboardPage';
import { PermissionNotice } from '@/components/common/States';
import { applicationService, feedbackService, missedPickupService, wastePickupService } from '@/services/resources';
import { CountCard } from '@/components/features/CountCard';
import { countOf } from '@/utils/count';
import { getRoleScopedPath } from '@/utils/roleRouting';

const TASKS = [
  { to: '/admin/scheduled-waste', label: 'Update pickup status and details' },
  { to: '/admin/missed-pickups', label: 'Resolve missed pickups' },
  { to: '/admin/applications', label: 'Process dustbin applications' },
  { to: '/admin/feedback', label: 'Answer resident feedback' },
  { to: '/admin/messages/scheduled', label: 'Read and send messages' },
  { to: '/admin/dustbins', label: 'Monitor dustbin sensors' },
];

export function StaffDashboardPage(): ReactElement {
  useDocumentTitle('Operations');
  const { can, user } = useAuth();
  return (
    <>
      <PageHeader title="Operations" description="Today's collections, resident requests and bin monitoring." />
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <CountCard
            label="Scheduled pickups"
            hint="All time"
            icon={<Truck className="size-5" aria-hidden="true" />}
            fetchCount={(s) => countOf(wastePickupService, {}, s)}
          />
          <CountCard
            label="Open missed pickups"
            hint="Status pending"
            icon={<CalendarX2 className="size-5" aria-hidden="true" />}
            fetchCount={(s) => countOf(missedPickupService, { status: 'pending' }, s)}
          />
          <CountCard
            label="Pending applications"
            hint="Awaiting a decision"
            icon={<ClipboardList className="size-5" aria-hidden="true" />}
            fetchCount={(s) => countOf(applicationService, { status: 'Pending' }, s)}
          />
          <CountCard
            label="Feedback received"
            hint="All time"
            icon={<MessageSquare className="size-5" aria-hidden="true" />}
            fetchCount={(s) => countOf(feedbackService, {}, s)}
          />
        </div>
        <Panel title="My tasks" description="Jump straight to the work you handle every day.">
          <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
            {TASKS.map((t) => (
              <li key={t.to} className="border-b border-line-200 px-4 py-3">
                <Link
                  to={getRoleScopedPath(user?.role ?? 'staff', t.to)}
                  className="font-medium text-brand-700 hover:underline"
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <OpenMissedPanel />
          {can('monitoring.view') ? (
            <BinFreshnessPanel />
          ) : (
            <Panel title="Bins without a recent reading" description="Monitoring data.">
              <PermissionNotice
                title="No access to monitoring data"
                description="Your role does not include bin monitoring."
              />
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
