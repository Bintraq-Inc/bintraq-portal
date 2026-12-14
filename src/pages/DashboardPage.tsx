import type { ReactElement, ReactNode } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, Repeat, Truck } from 'lucide-react';

import { TextField } from '@/components/common/Field';
import { MetricCard } from '@/components/common/MetricCard';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, PermissionNotice } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useQuery } from '@/hooks/useQuery';
import { dustbinService, getAnalyticsOverview, getAnalyticsSeries, missedPickupService } from '@/services/resources';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';
import { getFreshness } from '@/utils/freshness';
import { getRoleScopedPath } from '@/utils/roleRouting';

export function Panel({
  title,
  description,
  link,
  children,
}: {
  title: string;
  description: string;
  link?: { to: string; label: string };
  children: ReactNode;
}): ReactElement {
  return (
    <section aria-label={title} className="rounded-[10px] border border-line-200 bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line-200 px-4 py-3">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-[13px] text-ink-500">{description}</p>
        </div>
        {link && (
          <Link to={link.to} className="text-sm font-medium text-brand-700 hover:underline">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

interface DateRange {
  start_date?: string;
  end_date?: string;
}

function MetricsRow({ range }: { range: DateRange }): ReactElement {
  const { data, error, status, refetch } = useQuery(['overview', range], (signal) =>
    getAnalyticsOverview(range, signal),
  );
  const loading = !data && status === 'loading';
  const failed =
    !data && error ? (error.kind === 'forbidden' ? 'Your role cannot view analytics.' : error.message) : null;
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          label="Scheduled pickups (all time)"
          value={data?.scheduled_pickups}
          hint="Not affected by the date range"
          loading={loading}
          error={failed}
          onRetry={refetch}
          icon={<Truck className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="Open missed pickups"
          value={data?.open_missed_pickups}
          hint="Status pending"
          loading={loading}
          error={failed}
          onRetry={refetch}
          icon={<CalendarX2 className="size-5" aria-hidden="true" />}
        />
        <MetricCard
          label="Active subscriptions"
          value={data?.active_subscriptions}
          hint="Status active (excludes ended)"
          loading={loading}
          error={failed}
          onRetry={refetch}
          icon={<Repeat className="size-5" aria-hidden="true" />}
        />
      </div>
      {data && <p className="mt-2 text-xs text-ink-500">Updated at {formatJubaDateTime(data.as_of)} (Africa/Juba).</p>}
    </>
  );
}

function BarList({ rows }: { rows: { label: string; count: number }[] }): ReactElement {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="space-y-3 px-4 py-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between text-sm">
            <span>{r.label}</span>
            <span className="tabular-nums font-medium">{r.count}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-line-200" aria-hidden="true">
            <div className="h-2 rounded-full bg-brand-700" style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function SeriesPanels({ range }: { range: DateRange }): ReactElement {
  const { data, error, status, refetch } = useQuery(['series', range], (signal) => getAnalyticsSeries(range, signal));
  const panels = data
    ? [
        {
          title: 'Pickups by sector',
          description: data.pickups_date_scope,
          rows: data.pickups_by_sector.map((r) => ({ label: r.sector ?? 'No sector', count: r.count })),
        },
        {
          title: 'Missed pickups by status',
          description: `${data.start_date} to ${data.end_date}`,
          rows: data.missed_pickups_by_status.map((r) => ({ label: r.status, count: r.count })),
        },
        {
          title: 'Subscriptions by plan',
          description: `${data.start_date} to ${data.end_date}`,
          rows: data.subscriptions_by_type.map((r) => ({ label: r.plan, count: r.count })),
        },
      ]
    : [];
  if (!data) {
    return (
      <Panel title="Trends" description="Pickups, missed pickups and subscriptions.">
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
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {panels.map((p) => (
        <Panel key={p.title} title={p.title} description={p.description}>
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
        <ul className="divide-y divide-line-200">
          {data?.results.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium tabular-nums">{formatPhone(m.phone)}</p>
                <p className="truncate text-[13px] text-ink-700">{m.comments}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge tone="warning" label={m.status_display} />
                <span className="text-xs tabular-nums text-ink-500">{formatJubaDateTime(m.reported_at)}</span>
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
        <ul className="divide-y divide-line-200">
          {flagged.map((b) => {
            const f = getFreshness(b.last_updated);
            return (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="font-medium">{b.name}</p>
                  <p className="text-[13px] text-ink-700">{b.location}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge
                    tone={f === 'stale' ? 'warning' : f === 'offline' ? 'danger' : 'neutral'}
                    label={f === 'stale' ? 'Stale' : f === 'offline' ? 'Offline' : 'Unknown'}
                  />
                  <span className="text-xs tabular-nums text-ink-500">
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
  return (
    <>
      <PageHeader title="Dashboard" description="Collections, residents and bin data for Juba at a glance." />
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-3">
          <TextField
            id="dash-start"
            label="From"
            type="date"
            value={range.start_date ?? ''}
            onChange={(e) => setDate('start_date', e.target.value)}
          />
          <TextField
            id="dash-end"
            label="To"
            type="date"
            value={range.end_date ?? ''}
            onChange={(e) => setDate('end_date', e.target.value)}
          />
        </div>
        <MetricsRow range={range} />
        <SeriesPanels range={range} />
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
        <p className="rounded-[10px] border border-dashed border-line-200 px-4 py-3 text-sm text-ink-500">
          Bin map and the environment (AQI and weather) panel are not shown yet: the bin-to-sensor mapping and
          environment data are not available.
        </p>
      </div>
    </>
  );
}
