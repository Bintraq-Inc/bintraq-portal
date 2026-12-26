import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarX2, ClipboardList, ListChecks, MessageSquare, Radar, Truck } from 'lucide-react';

import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Panel } from '@/components/common/Panel';
import { BinFreshnessPanel, OpenMissedPanel } from '@/pages/DashboardPage';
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
  { to: '/admin/messages/scheduled', label: 'Read messages' },
  { to: '/admin/dustbins', label: 'Monitor dustbin sensors' },
];

export function StaffDashboardPage(): ReactElement {
  useDocumentTitle('Operations');
  const { can, user } = useAuth();
  return (
    <>
      <PageHeader title="Operations" description="Today's collections, resident requests and bin monitoring." />
      <div className="dash-stack">
        <section className="dash-metrics mb-0!" aria-label="Key figures">
          <CountCard
            label="Scheduled pickups"
            hint="All time"
            to={getRoleScopedPath(user?.role ?? 'staff', '/admin/scheduled-waste')}
            icon={<Truck size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(wastePickupService, {}, s)}
          />
          <CountCard
            label="Open missed pickups"
            hint="Status pending"
            tone="lime"
            to={`${getRoleScopedPath(user?.role ?? 'staff', '/admin/missed-pickups')}?status=pending`}
            icon={<CalendarX2 size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(missedPickupService, { status: 'pending' }, s)}
          />
          <CountCard
            label="Pending applications"
            hint="Awaiting a decision"
            tone="teal"
            to={`${getRoleScopedPath(user?.role ?? 'staff', '/admin/applications')}?status=Pending`}
            icon={<ClipboardList size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(applicationService, { status: 'Pending' }, s)}
          />
          <CountCard
            label="Feedback received"
            hint="All time"
            tone="brand"
            to={getRoleScopedPath(user?.role ?? 'staff', '/admin/feedback')}
            icon={<MessageSquare size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(feedbackService, {}, s)}
          />
        </section>
        {can('records.edit') && (
          <Panel
            title="My tasks"
            description="Jump straight to the work you handle every day."
            icon={<ListChecks size={17} />}
          >
            <ul className="dash-operations dash-grid cols-2">
              {TASKS.map((t) => (
                <li key={t.to}>
                  <Link to={getRoleScopedPath(user?.role ?? 'staff', t.to)} className="dash-operation">
                    {t.label}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <div className="dash-grid cols-2">
          <OpenMissedPanel />
          {can('monitoring.view') ? (
            <BinFreshnessPanel />
          ) : (
            <Panel title="Bins without a recent reading" description="Monitoring data." icon={<Radar size={17} />}>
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
