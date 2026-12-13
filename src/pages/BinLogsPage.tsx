import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { StatusTone } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { BIN_STATUS_CHOICES, binStatusService } from '@/services/resources';
import type { BinReportedStatus, BinStatusLog } from '@/types/Records.types';
import { formatJubaDateTime } from '@/utils/formatters';

const TONES: Record<BinReportedStatus, StatusTone> = { EMPTY: 'success', HALF: 'warning', FULL: 'danger' };

const FILTERS: FilterField[] = [
  { key: 'device_id', label: 'Device ID', type: 'text', placeholder: 'Sensor device ID' },
  { key: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Gayaza Town' },
  { key: 'status', label: 'Reported status', type: 'select', options: BIN_STATUS_CHOICES },
  { key: 'date_from', label: 'From', type: 'date' },
  { key: 'date_to', label: 'To', type: 'date' },
];

const COLUMNS: Column<BinStatusLog>[] = [
  { key: 'device', header: 'Device', render: (r) => r.device_id || <span className="text-ink-500">Not reported</span> },
  { key: 'location', header: 'Location', render: (r) => r.location },
  {
    key: 'status',
    header: 'Reported status',
    render: (r) => (
      <StatusBadge
        tone={TONES[r.status]}
        label={BIN_STATUS_CHOICES.find((c) => c.value === r.status)?.label ?? r.status}
      />
    ),
  },
  { key: 'distance', header: 'Distance (raw)', align: 'right', render: (r) => r.distance },
  {
    key: 'timestamp',
    header: 'Timestamp (Africa/Juba)',
    render: (r) => <span className="tabular-nums">{formatJubaDateTime(r.timestamp)}</span>,
  },
];

export function BinLogsPage(): ReactElement {
  return (
    <RecordListPage<BinStatusLog>
      title="Bin status logs"
      description="Time-stamped status reports from bin sensors. Distance is shown as received; its unit is not defined yet."
      breadcrumb={[{ label: 'Monitoring' }, { label: 'Bin status logs' }]}
      label="Bin status logs"
      service={binStatusService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No bin status reports"
      emptyDescription="Sensor reports will appear here once bins start sending data."
      exportFilename="bin-status-logs.csv"
    />
  );
}
