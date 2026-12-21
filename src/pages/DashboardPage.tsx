import type { ReactElement } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, CalendarX2, MapPin, Phone, Radar, Repeat, Truck, Users } from 'lucide-react';

import { TextField } from '@/components/common/Field';
import { MetricCard } from '@/components/common/MetricCard';
import { PageHeader } from '@/components/common/PageHeader';
import { Panel } from '@/components/common/Panel';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, PermissionNotice } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useQuery } from '@/hooks/useQuery';
import type { QueryResult } from '@/hooks/useQuery';
import { dustbinService, getAnalyticsOverview, getAnalyticsSeries, missedPickupService } from '@/services/resources';
import type { AnalyticsOverview } from '@/types/Records.types';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';
import { getFreshness } from '@/utils/freshness';
import { getRoleScopedPath } from '@/utils/roleRouting';

interface DateRange {
  start_date?: string;
  end_date?: string;
}

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Juba' }).format(new Date()),
  );
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** Overview banner (guide §8.2): greeting, open work as pills, and the date range. */
function Banner({
  data,
  range,
  onChange,
}: {
  data: AnalyticsOverview | undefined;
  range: DateRange;
  onChange: (key: keyof DateRange, value: string) => void;
}): ReactElement {
  const { user } = useAuth();
  const firstName = user?.displayName.split(/\s+/)[0];
  return (
    <section className="dash-banner" aria-label="Overview">
      <div>
        <h2>
          {greeting()}
          {firstName ? `, ${firstName}` : ''}
        </h2>
        <p>Collections, residents and bin data for Juba at a glance.</p>
        {data && data.open_missed_pickups > 0 && (
          <ul aria-label="Needs attention">
            <li>
              <Link to={`${getRoleScopedPath(user?.role ?? 'super_admin', '/admin/missed-pickups')}?status=pending`}>
                <CalendarX2 size={16} aria-hidden="true" />
                {data.open_missed_pickups.toLocaleString('en-US')} missed{' '}
                {data.open_missed_pickups === 1 ? 'pickup' : 'pickups'} pending
              </Link>
            </li>
          </ul>
        )}
      </div>
      <div className="dash-banner-side">
        <div className="dash-banner-dates" role="group" aria-label="Date range for trends">
          <TextField
            id="dash-start"
            label="From"
            type="date"
            value={range.start_date ?? ''}
            onChange={(e) => onChange('start_date', e.target.value)}
          />
          <TextField
            id="dash-end"
            label="To"
            type="date"
            value={range.end_date ?? ''}
            onChange={(e) => onChange('end_date', e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}

function MetricsRow({ query }: { query: QueryResult<AnalyticsOverview> }): ReactElement {
  const { user } = useAuth();
  const scoped = (path: string) => getRoleScopedPath(user?.role ?? 'super_admin', path);
  const { data, error, status, refetch } = query;
  const loading = !data && status === 'loading';
  const failed =
    !data && error ? (error.kind === 'forbidden' ? 'Your role cannot view analytics.' : error.message) : null;
  return (
    <div className="grid gap-2">
      <section className="dash-metrics cols-3 mb-0!" aria-label="Key figures">
        <MetricCard
          label="Scheduled pickups (all time)"
          value={data?.scheduled_pickups}
          hint="Not affected by the date range"
          loading={loading}
          error={failed}
          onRetry={refetch}
          to={scoped('/admin/scheduled-waste')}
          icon={<Truck size={19} aria-hidden="true" />}
        />
        <MetricCard
          label="Open missed pickups"
          value={data?.open_missed_pickups}
          hint="Status pending"
          loading={loading}
          error={failed}
          onRetry={refetch}
          tone="lime"
          to={`${scoped('/admin/missed-pickups')}?status=pending`}
          icon={<CalendarX2 size={19} aria-hidden="true" />}
        />
        <MetricCard
          label="Active subscriptions"
          value={data?.active_subscriptions}
          hint="Status active (excludes ended)"
          loading={loading}
          error={failed}
          onRetry={refetch}
          tone="teal"
          to={scoped('/admin/subscriptions')}
          icon={<Repeat size={19} aria-hidden="true" />}
        />
      </section>
      {data && <p className="dash-note">Updated at {formatJubaDateTime(data.as_of)} (Africa/Juba).</p>}
    </div>
  );
}

function BarList({ rows }: { rows: { label: string; count: number }[] }): ReactElement {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="dash-bars">
      {rows.map((r) => (
        <li key={r.label}>
          <div>
            <span>{r.label}</span>
            <span>{r.count.toLocaleString('en-US')}</span>
          </div>
          <div className="dash-bar-track" aria-hidden="true">
            <div style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function SeriesPanels({ range }: { range: DateRange }): ReactElement {
  const { data, error, status, refetch } = useQuery(['series', range], (signal) => getAnalyticsSeries(range, signal));
  if (!data) {
    return (
      <Panel title="Trends" description="Pickups, missed pickups and subscriptions." icon={<BarChart3 size={17} />}>
        {status === 'loading' ? (
          <TableSkeleton rows={3} columns={3} />
        ) : error?.kind === 'forbidden' ? (
          <PermissionNotice title="No access to analytics" description="Your role cannot view analytics." />
        ) : (
          <ErrorState compact message={error?.message ?? 'Could not load analytics.'} onRetry={refetch} />
        )}
      </Panel>
    );
  }
  const panels = [
    {
      title: 'Pickups by sector',
      description: data.pickups_date_scope,
      icon: <MapPin size={17} />,
      tone: undefined,
      rows: data.pickups_by_sector.map((r) => ({ label: r.sector ?? 'No sector', count: r.count })),
    },
    {
      title: 'Missed pickups by status',
      description: `${data.start_date} to ${data.end_date}`,
      icon: <CalendarX2 size={17} />,
      tone: 'lime' as const,
      rows: data.missed_pickups_by_status.map((r) => ({ label: r.status, count: r.count })),
    },
    {
      title: 'Subscriptions by plan',
      description: `${data.start_date} to ${data.end_date}`,
      icon: <Users size={17} />,
      tone: 'teal' as const,
      rows: data.subscriptions_by_type.map((r) => ({ label: r.plan, count: r.count })),
    },
  ];
  return (
    <div className="dash-grid cols-3">
      {panels.map((p) => (
        <Panel key={p.title} title={p.title} description={p.description} icon={p.icon} tone={p.tone}>
          {p.rows.length === 0 ? <EmptyState compact title="No data for this range" /> : <BarList rows={p.rows} />}
        </Panel>
      ))}
    </div>
  );
}

export function OpenMissedPanel(): ReactElement {
  const { user } = useAuth();
  const { data, error, status, refetch } = useQuery(['dash-missed'], (signal) =>
    missedPickupService.list({ page: 1, pageSize: 5, filters: { status: 'pending' } }, signal),
  );
  return (
    <Panel
      title="Missed pickups needing attention"
      description="Most recent reports that are still pending."
      icon={<CalendarX2 size={17} />}
      tone="lime"
      link={{
        to: `${getRoleScopedPath(user?.role ?? 'super_admin', '/admin/missed-pickups')}?status=pending`,
        label: 'View all pending',
      }}
    >
      {!data && status === 'loading' ? (
        <TableSkeleton rows={3} columns={3} />
      ) : !data && error ? (
        <ErrorState compact message={error.message} onRetry={refetch} />
      ) : data && data.results.length === 0 ? (
        <EmptyState compact title="No pending missed pickups" description="Everything reported has been resolved." />
      ) : (
        <ul className="dash-list">
          {data?.results.map((m) => (
            <li key={m.id} className="dash-activity-item" data-tone="lime">
              <span aria-hidden="true">
                <Phone size={16} />
              </span>
              <div>
                <p className="font-bold tabular-nums">{formatPhone(m.phone)}</p>
                <p className="truncate">{m.comments}</p>
              </div>
              <div>
                <StatusBadge tone="warning" label={m.status_display} />
                <span>{formatJubaDateTime(m.reported_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function BinFreshnessPanel(): ReactElement {
  const { user } = useAuth();
  const { data, error, status, refetch } = useQuery(['dash-bins'], (signal) =>
    dustbinService.list({ page: 1, pageSize: 100, filters: {} }, signal),
  );
  const flagged = data?.results.filter((b) => getFreshness(b.last_updated) !== 'recent') ?? [];
  return (
    <Panel
      title="Bins without a recent reading"
      description="Bins whose last reading is stale, offline or missing. This is data freshness, not a fullness alert."
      icon={<Radar size={17} />}
      tone="teal"
      link={{ to: getRoleScopedPath(user?.role ?? 'super_admin', '/admin/dustbins'), label: 'View dustbins' }}
    >
      {!data && status === 'loading' ? (
        <TableSkeleton rows={3} columns={3} />
      ) : !data && error ? (
        error.kind === 'forbidden' ? (
          <PermissionNotice title="No access to dustbin data" description="Your role cannot view monitoring data." />
        ) : (
          <ErrorState compact message={error.message} onRetry={refetch} />
        )
      ) : flagged.length === 0 ? (
        <EmptyState compact title="All bins reported recently" />
      ) : (
        <ul className="dash-list">
          {flagged.map((b) => {
            const f = getFreshness(b.last_updated);
            return (
              <li key={b.id} className="dash-activity-item" data-tone="teal">
                <span aria-hidden="true">
                  <Radar size={16} />
                </span>
                <div>
                  <p className="font-bold">{b.name}</p>
                  <p>{b.location}</p>
                </div>
                <div>
                  <StatusBadge
                    tone={f === 'stale' ? 'warning' : f === 'offline' ? 'danger' : 'neutral'}
                    label={f === 'stale' ? 'Stale' : f === 'offline' ? 'Offline' : 'Unknown'}
                  />
                  <span>
                    {b.last_updated ? `Last reading ${formatJubaDateTime(b.last_updated)}` : 'No reading received'}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export function DashboardPage(): ReactElement {
  useDocumentTitle('Dashboard');
  const { can } = useAuth();
  const [range, setRange] = useState<DateRange>({});
  const setDate = (key: keyof DateRange, value: string) => setRange((r) => ({ ...r, [key]: value || undefined }));
  const overview = useQuery(['overview', range], (signal) => getAnalyticsOverview(range, signal));
  return (
    <>
      <PageHeader title="Dashboard" description="Collections, residents and bin data for Juba." />
      <Banner data={overview.data} range={range} onChange={setDate} />
      <div className="dash-stack">
        <MetricsRow query={overview} />
        <SeriesPanels range={range} />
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
        <p className="notice quiet">
          Bin map and the environment (AQI and weather) panel are not shown yet: the bin-to-sensor mapping and
          environment data are not available.
        </p>
      </div>
    </>
  );
}
