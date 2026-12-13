import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import { TruncatedText } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { StatusTone } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { StatusChangeAction } from '@/components/features/RowActions';
import { allowedChoices, APPLICATION_STATUS_CHOICES, applicationService } from '@/services/resources';
import type { ApplicationStatus, DustbinApplication } from '@/types/Records.types';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';

const TONES: Record<ApplicationStatus, StatusTone> = { Pending: 'warning', Approved: 'success', Rejected: 'danger' };

const FILTERS: FilterField[] = [
  { key: 'q', label: 'Name or location', type: 'text', placeholder: 'e.g. Munuki' },
  { key: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +256…' },
  { key: 'status', label: 'Status', type: 'select', options: APPLICATION_STATUS_CHOICES },
];

const COLUMNS: Column<DustbinApplication>[] = [
  {
    key: 'applicant',
    header: 'Applicant',
    render: (r) => (
      <div>
        <p>{r.name}</p>
        <p className="text-xs font-normal tabular-nums text-ink-500">{formatPhone(r.phone)}</p>
      </div>
    ),
  },
  { key: 'location', header: 'Location', render: (r) => <TruncatedText value={r.location} maxWidth="max-w-[14rem]" /> },
  { key: 'business', header: 'Business type', render: (r) => r.business_type },
  { key: 'waste', header: 'Waste generated', render: (r) => r.waste_type_generation },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge tone={TONES[r.status]} label={r.status} /> },
  {
    key: 'updated',
    header: 'Updated (Africa/Juba)',
    render: (r) => <span className="tabular-nums">{formatJubaDateTime(r.updated_at)}</span>,
  },
];

export function ApplicationsPage(): ReactElement {
  return (
    <RecordListPage<DustbinApplication>
      title="Dustbin applications"
      description="Review applications for a dustbin and approve or reject them."
      breadcrumb={[{ label: 'Residents' }, { label: 'Dustbin applications' }]}
      label="Dustbin applications"
      service={applicationService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No dustbin applications"
      emptyDescription="Applications submitted by residents and businesses will appear here."
      detail={{
        title: (r) => `Application from ${r.name}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Applicant', value: r.name },
              { label: 'Phone', value: formatPhone(r.phone) },
              { label: 'Location', value: r.location },
              { label: 'Business type', value: r.business_type },
              { label: 'Waste generated', value: r.waste_type_generation },
              { label: 'Status', value: <StatusBadge tone={TONES[r.status]} label={r.status} /> },
              { label: 'Submitted (Africa/Juba)', value: formatJubaDateTime(r.created_at) },
              { label: 'Last updated (Africa/Juba)', value: formatJubaDateTime(r.updated_at) },
            ]}
          />
        ),
      }}
      renderActions={(row, { refetch }) => (
        <StatusChangeAction
          recordName={`application from ${row.name}`}
          currentValue={row.status}
          currentLabel={row.status}
          choices={allowedChoices('application', row.status, APPLICATION_STATUS_CHOICES)}
          update={(status) => applicationService.update(row.id, { status: status as ApplicationStatus })}
          successMessage={(label) => `Application ${label.toLowerCase()}.`}
          onDone={refetch}
        />
      )}
    />
  );
}
