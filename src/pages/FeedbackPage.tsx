import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import { TruncatedText } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { RecordListPage } from '@/components/features/RecordListPage';
import { feedbackService } from '@/services/resources';
import type { Feedback } from '@/types/Records.types';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';

const FILTERS: FilterField[] = [
  { key: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +256…' },
  { key: 'date_from', label: 'Submitted from', type: 'date' },
  { key: 'date_to', label: 'Submitted to', type: 'date' },
];

const COLUMNS: Column<Feedback>[] = [
  { key: 'phone', header: 'Phone', render: (r) => <span className="tabular-nums">{formatPhone(r.phone)}</span> },
  { key: 'message', header: 'Message', render: (r) => <TruncatedText value={r.message} maxWidth="max-w-md" /> },
  {
    key: 'submitted',
    header: 'Submitted (Africa/Juba)',
    render: (r) => <span className="tabular-nums">{formatJubaDateTime(r.created_at)}</span>,
  },
];

export function FeedbackPage(): ReactElement {
  return (
    <RecordListPage<Feedback>
      title="Feedback"
      description="Read feedback sent by residents."
      breadcrumb={[{ label: 'Residents' }, { label: 'Feedback' }]}
      label="Feedback"
      service={feedbackService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No feedback yet"
      emptyDescription="Feedback submitted by residents will appear here."
      detail={{
        title: (r) => `Feedback from ${formatPhone(r.phone)}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Phone', value: formatPhone(r.phone) },
              { label: 'Submitted (Africa/Juba)', value: formatJubaDateTime(r.created_at) },
              { label: 'Message', value: r.message },
            ]}
          />
        ),
      }}
    />
  );
}
