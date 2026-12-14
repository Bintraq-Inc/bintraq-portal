import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { StatusBadge } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { DeleteAction, StatusChangeAction } from '@/components/features/RowActions';
import { ReceiptAction } from '@/components/features/ReceiptAction';
import { allowedChoices, SUBSCRIPTION_STATE_CHOICES, subscriptionService } from '@/services/resources';
import type { Subscription } from '@/types/Records.types';
import { SECTORS, SUBSCRIPTION_PLANS } from '@/utils/choices';
import { formatAmount, formatJubaDate, formatPhone } from '@/utils/formatters';

const FILTERS: FilterField[] = [
  { key: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +256…' },
  {
    key: 'plan',
    label: 'Plan',
    type: 'select',
    options: SUBSCRIPTION_PLANS.map((p) => ({ value: p, label: p })),
  },
  { key: 'sector', label: 'Sector', type: 'select', options: SECTORS.map((s) => ({ value: s, label: s })) },
  { key: 'active', label: 'State', type: 'select', options: SUBSCRIPTION_STATE_CHOICES },
];

function StateCell({ row }: { row: Subscription }): ReactElement {
  return (
    <StatusBadge
      tone={row.active === 'active' ? 'success' : 'neutral'}
      label={row.active === 'active' ? 'Active' : 'Ended'}
    />
  );
}

const COLUMNS: Column<Subscription>[] = [
  { key: 'phone', header: 'Phone', render: (r) => <span className="tabular-nums">{formatPhone(r.phone)}</span> },
  { key: 'plan', header: 'Plan', render: (r) => r.plan },
  { key: 'sector', header: 'Sector', render: (r) => r.sector ?? '—' },
  {
    key: 'period',
    header: 'Start – end',
    render: (r) => (
      <span className="tabular-nums">
        {formatJubaDate(r.start_date)} – {r.end_date ? formatJubaDate(r.end_date) : 'open'}
      </span>
    ),
  },
  { key: 'state', header: 'State', render: (r) => <StateCell row={r} /> },
  { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatAmount(r.amount, r.currency) },
];

export function SubscriptionsPage(): ReactElement {
  return (
    <RecordListPage<Subscription>
      title="Subscriptions"
      description="Check resident subscription plans and end or reactivate them."
      breadcrumb={[{ label: 'Residents' }, { label: 'Subscriptions' }]}
      label="Subscriptions"
      service={subscriptionService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No subscriptions yet"
      emptyDescription="Subscriptions created by residents will appear here."
      exportFilename="subscriptions.csv"
      detail={{
        title: (r) => `Subscription for ${formatPhone(r.phone)}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Phone', value: formatPhone(r.phone) },
              { label: 'Plan', value: r.plan },
              { label: 'Sector', value: r.sector ?? '—' },
              { label: 'Start date', value: formatJubaDate(r.start_date) },
              { label: 'End date', value: r.end_date ? formatJubaDate(r.end_date) : 'Open-ended' },
              { label: 'State', value: <StateCell row={r} /> },
              { label: 'Amount', value: formatAmount(r.amount, r.currency) },
            ]}
          />
        ),
      }}
      renderActions={(row, { refetch }) => (
        <>
          <ReceiptAction
            receipt={{
              kind: 'Subscription',
              number: `SUB-${row.id}`,
              phone: formatPhone(row.phone),
              description: `${row.plan} plan`,
              amount: row.amount,
              currency: row.currency,
              details: [
                { label: 'Sector', value: row.sector ?? '—' },
                {
                  label: 'Period',
                  value: `${formatJubaDate(row.start_date)} – ${row.end_date ? formatJubaDate(row.end_date) : 'open'}`,
                },
              ],
            }}
          />
          <StatusChangeAction
            recordName={`subscription for ${formatPhone(row.phone)}`}
            currentValue={row.active}
            currentLabel={row.active === 'active' ? 'Active' : 'Ended'}
            choices={allowedChoices('subscription', row.active, SUBSCRIPTION_STATE_CHOICES)}
            update={(active) => subscriptionService.update(row.id, { active: active as Subscription['active'] })}
            successMessage={(label) => `Subscription set to ${label.toLowerCase()}.`}
            onDone={refetch}
            permission="billing.manage"
          />
          <DeleteAction
            recordName={`subscription for ${formatPhone(row.phone)}`}
            remove={() => subscriptionService.remove(row.id)}
            onDone={refetch}
          />
        </>
      )}
    />
  );
}
