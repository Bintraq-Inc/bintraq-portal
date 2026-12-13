import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import { TruncatedText } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { StatusBadge } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { DeleteAction, StatusChangeAction } from '@/components/features/RowActions';
import { allowedChoices, MISSED_STATUS_CHOICES, missedPickupService } from '@/services/resources';
import type { MissedPickup } from '@/types/Records.types';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';

const FILTERS: FilterField[] = [
  { key: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +256…' },
  { key: 'status', label: 'Status', type: 'select', options: MISSED_STATUS_CHOICES },
  { key: 'date_from', label: 'Reported from', type: 'date' },
  { key: 'date_to', label: 'Reported to', type: 'date' },
];

function StatusCell({ row }: { row: MissedPickup }): ReactElement {
  const resolved = row.status.toLowerCase() === 'resolved';
  return <StatusBadge tone={resolved ? 'success' : 'warning'} label={row.status_display} />;
}

const COLUMNS: Column<MissedPickup>[] = [
  { key: 'phone', header: 'Phone', render: (r) => <span className="tabular-nums">{formatPhone(r.phone)}</span> },
  { key: 'pickup', header: 'Linked pickup', render: (r) => (r.waste_pickup ? `#${r.waste_pickup}` : 'Not linked') },
  {
    key: 'reported',
    header: 'Reported (Africa/Juba)',
    render: (r) => <span className="tabular-nums">{formatJubaDateTime(r.reported_at)}</span>,
  },
  { key: 'status', header: 'Status', render: (r) => <StatusCell row={r} /> },
  { key: 'comments', header: 'Comments', render: (r) => <TruncatedText value={r.comments} maxWidth="max-w-[16rem]" /> },
];

export function MissedPickupsPage(): ReactElement {
  return (
    <RecordListPage<MissedPickup>
      title="Missed pickups"
      description="Review resident reports of missed collections and resolve them."
      breadcrumb={[{ label: 'Collections' }, { label: 'Missed pickups' }]}
      label="Missed pickups"
      service={missedPickupService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No missed pickups reported"
      emptyDescription="Reports from residents will appear here."
      exportFilename="missed-pickups.csv"
      detail={{
        title: (r) => `Missed pickup report #${r.id}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Phone', value: formatPhone(r.phone) },
              { label: 'Linked pickup', value: r.waste_pickup ? `#${r.waste_pickup}` : 'Not linked' },
              { label: 'Reported (Africa/Juba)', value: formatJubaDateTime(r.reported_at) },
              { label: 'Status', value: <StatusCell row={r} /> },
              { label: 'Comments', value: r.comments || '—' },
            ]}
          />
        ),
      }}
      renderActions={(row, { refetch }) => (
        <>
          <StatusChangeAction
            recordName={`missed pickup report #${row.id} from ${formatPhone(row.phone)}`}
            currentValue={row.status}
            currentLabel={row.status_display}
            choices={allowedChoices('missed', row.status.toLowerCase(), MISSED_STATUS_CHOICES)}
            update={(status) => missedPickupService.update(row.id, { status })}
            successMessage={(label) => `Missed pickup marked ${label.toLowerCase()}.`}
            onDone={refetch}
          />
          <DeleteAction
            recordName={`missed pickup report #${row.id}`}
            remove={() => missedPickupService.remove(row.id)}
            onDone={refetch}
          />
        </>
      )}
    />
  );
}
