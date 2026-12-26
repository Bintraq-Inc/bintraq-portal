import type { ReactElement } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileSpreadsheet, Receipt, Repeat, Truck } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/Field';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, ErrorState } from '@/components/common/States';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CountCard } from '@/components/features/CountCard';
import { ReceiptAction } from '@/components/features/ReceiptAction';
import { StatusChangeAction } from '@/components/features/RowActions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useMutation } from '@/hooks/useMutation';
import { useQuery } from '@/hooks/useQuery';
import { useToast } from '@/hooks/useToast';
import { Panel } from '@/components/common/Panel';
import {
  allowedChoices,
  SUBSCRIPTION_STATE_CHOICES,
  subscriptionService,
  wastePickupService,
} from '@/services/resources';
import type { Subscription } from '@/types/Records.types';
import { downloadBlob } from '@/utils/csv';
import { formatAmount, formatJubaDate, formatPhone } from '@/utils/formatters';
import { countOf } from '@/utils/count';
import { currentMonth, monthRange, yearRange } from '@/utils/reportPeriods';
import type { DateRangeFilters, ReportPeriod } from '@/utils/reportPeriods';

interface ReportDefinition {
  key: string;
  title: string;
  description: string;
  fileStem: string;
  exportCsv: (filters: Record<string, string>) => Promise<Blob>;
}

function ReportButton({
  report,
  range,
  label,
}: {
  report: ReportDefinition;
  range: DateRangeFilters | null;
  label: string;
}): ReactElement {
  const { notify } = useToast();
  const mutation = useMutation(async () => {
    if (!range) return;
    try {
      const blob = await report.exportCsv({ ...range });
      downloadBlob(blob, `${report.fileStem}-${label}.csv`);
      notify('success', `${report.title} for ${label} downloaded.`);
    } catch (error) {
      notify('error', `The ${report.title.toLowerCase()} could not be generated. Try again in a moment.`);
      throw error;
    }
  });
  return (
    <li className="dash-operation flex-wrap">
      <div className="min-w-0">
        <p className="m-0">{report.title}</p>
        <p className="m-0 text-[13px] font-normal text-muted">{report.description}</p>
      </div>
      <Button
        loading={mutation.isPending}
        disabled={!range}
        onClick={() => void mutation.run()}
        icon={<Download className="size-4" aria-hidden="true" />}
      >
        {mutation.isPending ? 'Preparing…' : 'Download CSV'}
      </Button>
    </li>
  );
}

const REPORTS: ReportDefinition[] = [
  {
    key: 'billing',
    title: 'Billing report',
    description: 'Subscription plans, periods and amounts billed.',
    fileStem: 'billing-subscriptions',
    exportCsv: (f) => subscriptionService.exportCsv?.(f) ?? Promise.reject(new Error('Not available')),
  },
  {
    key: 'pickup-payments',
    title: 'Pickup payments report',
    description: 'Scheduled pickups with the amount charged for each.',
    fileStem: 'billing-pickup-payments',
    exportCsv: (f) => wastePickupService.exportCsv?.(f) ?? Promise.reject(new Error('Not available')),
  },
];

function ReportsPanel(): ReactElement {
  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(Number(currentMonth().slice(0, 4)));
  const range = period === 'monthly' ? monthRange(month) : yearRange(year);
  const label = period === 'monthly' ? month : String(year);

  return (
    <Panel
      title="Reports and exports"
      description="Download billing data for a month or a whole year. Files cover the selected period only."
      icon={<FileSpreadsheet size={17} />}
      tone="teal"
    >
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div role="group" aria-label="Report period" className="dash-tabs mb-0!">
          <button type="button" aria-pressed={period === 'monthly'} onClick={() => setPeriod('monthly')}>
            Monthly
          </button>
          <button type="button" aria-pressed={period === 'annual'} onClick={() => setPeriod('annual')}>
            Annual
          </button>
        </div>
        {period === 'monthly' ? (
          <TextField
            id="report-month"
            label="Month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        ) : (
          <TextField
            id="report-year"
            label="Year"
            type="number"
            min={2000}
            max={2100}
            value={String(year)}
            onChange={(e) => setYear(Number(e.target.value))}
          />
        )}
      </div>
      {!range && (
        <p role="alert" className="error mb-3">
          Choose a valid {period === 'monthly' ? 'month' : 'year'}.
        </p>
      )}
      <ul className="dash-operations">
        {REPORTS.map((r) => (
          <ReportButton key={r.key} report={r} range={range} label={label} />
        ))}
      </ul>
    </Panel>
  );
}

function BillingQueue(): ReactElement {
  const { data, error, status, refetch } = useQuery(['billing-ended'], (signal) =>
    subscriptionService.list({ page: 1, pageSize: 8, filters: { active: 'ended' } }, signal),
  );
  return (
    <Panel
      title="Lapsed subscriptions"
      description="Ended subscriptions that can be reactivated after payment."
      link={{ to: '/cashier/subscriptions?active=ended', label: 'View all' }}
      icon={<Repeat size={17} />}
    >
      {!data && status === 'loading' ? (
        <TableSkeleton rows={3} columns={3} />
      ) : !data && error ? (
        <ErrorState compact message={error.message} onRetry={refetch} />
      ) : data && data.results.length === 0 ? (
        <EmptyState compact title="No lapsed subscriptions" description="Every subscription is active." />
      ) : (
        <ul className="dash-list">
          {data?.results.map((s: Subscription) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 border-t border-stroke py-3 first:border-t-0 first:pt-0"
            >
              <div className="min-w-0">
                <p className="m-0 font-bold tabular-nums">{formatPhone(s.phone)}</p>
                <p className="m-0 text-[13px] text-muted">
                  {s.plan} · ended {s.end_date ? formatJubaDate(s.end_date) : '—'} ·{' '}
                  {formatAmount(s.amount, s.currency)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <StatusBadge tone="neutral" label="Ended" />
                <ReceiptAction
                  receipt={{
                    kind: 'Subscription',
                    number: `SUB-${s.id}`,
                    phone: formatPhone(s.phone),
                    description: `${s.plan} plan`,
                    amount: s.amount,
                    currency: s.currency,
                    details: [
                      {
                        label: 'Period',
                        value: `${formatJubaDate(s.start_date)} – ${s.end_date ? formatJubaDate(s.end_date) : 'open'}`,
                      },
                    ],
                  }}
                />
                <StatusChangeAction
                  recordName={`subscription for ${formatPhone(s.phone)}`}
                  currentValue={s.active}
                  currentLabel="Ended"
                  label="Reactivate"
                  permission="billing.manage"
                  choices={allowedChoices('subscription', s.active, SUBSCRIPTION_STATE_CHOICES)}
                  update={(active) => subscriptionService.update(s.id, { active: active as Subscription['active'] })}
                  successMessage={(l) => `Subscription set to ${l.toLowerCase()}.`}
                  onDone={refetch}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function CashierDashboardPage(): ReactElement {
  useDocumentTitle('Billing');
  return (
    <>
      <PageHeader title="Billing" description="Subscriptions, payments, receipts and billing reports." />
      <div className="dash-stack">
        <section className="dash-metrics cols-3 mb-0!" aria-label="Key figures">
          <CountCard
            label="Active subscriptions"
            hint="Currently paid up"
            tone="teal"
            to="/cashier/subscriptions?active=active"
            icon={<Repeat size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(subscriptionService, { active: 'active' }, s)}
          />
          <CountCard
            label="Lapsed subscriptions"
            hint="Waiting to be reactivated"
            tone="lime"
            to="/cashier/subscriptions?active=ended"
            icon={<Repeat size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(subscriptionService, { active: 'ended' }, s)}
          />
          <CountCard
            label="Scheduled pickups"
            hint="All pickups with an amount charged"
            to="/cashier/scheduled-waste"
            icon={<Truck size={19} aria-hidden="true" />}
            fetchCount={(s) => countOf(wastePickupService, {}, s)}
          />
        </section>
        <ul className="dash-operations dash-grid cols-2" aria-label="Quick actions">
          <li>
            <Link className="dash-operation" to="/cashier/subscriptions">
              <span className="flex items-center gap-3">
                <Repeat size={18} aria-hidden="true" />
                Register, renew or reactivate subscriptions
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link className="dash-operation" to="/cashier/scheduled-waste">
              <span className="flex items-center gap-3">
                <Receipt size={18} aria-hidden="true" />
                Pickup payments and receipts
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
        </ul>
        <div className="dash-grid cols-2">
          <BillingQueue />
          <ReportsPanel />
        </div>
      </div>
    </>
  );
}
