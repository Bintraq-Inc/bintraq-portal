import type { ReactElement } from 'react';

import type { Column } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { FreshnessIndicator } from '@/components/common/FreshnessIndicator';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { StatusBadge } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { dustbinService } from '@/services/resources';
import type { Dustbin } from '@/types/Records.types';

const FILTERS: FilterField[] = [{ key: 'q', label: 'Bin name or location', type: 'text', placeholder: 'e.g. Gayaza' }];

function FillCell({ bin }: { bin: Dustbin }): ReactElement {
  const fill = bin.fill_level === null ? NaN : Number(bin.fill_level);
  if (Number.isNaN(fill)) return <span className="text-ink-500">Unknown</span>;
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-line-200" aria-hidden="true">
        <div className="h-full bg-brand-500" style={{ width: `${Math.min(100, Math.max(0, fill))}%` }} />
      </div>
      <span className="tabular-nums">{fill}%</span>
    </div>
  );
}

function LocationQuality({ bin }: { bin: Dustbin }): ReactElement {
  const lat = bin.latitude === null ? NaN : Number(bin.latitude);
  const lng = bin.longitude === null ? NaN : Number(bin.longitude);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return <StatusBadge tone="warning" label="Missing coordinates" />;
  }
  return (
    <span className="tabular-nums text-ink-700">
      {lat.toFixed(4)}, {lng.toFixed(4)}
    </span>
  );
}

const COLUMNS: Column<Dustbin>[] = [
  {
    key: 'bin',
    header: 'Bin',
    render: (b) => (
      <div>
        <p>{b.name}</p>
        <p className="text-xs font-normal text-ink-500">{b.location || 'No location recorded'}</p>
      </div>
    ),
  },
  { key: 'fill', header: 'Last known fill', render: (b) => <FillCell bin={b} /> },
  { key: 'load', header: 'Load type', render: (b) => b.load_type },
  { key: 'coords', header: 'Coordinates', render: (b) => <LocationQuality bin={b} /> },
  { key: 'freshness', header: 'Data freshness', render: (b) => <FreshnessIndicator timestamp={b.last_updated} /> },
];

export function DustbinsPage(): ReactElement {
  return (
    <RecordListPage<Dustbin>
      title="Dustbins"
      description="Last known fill level per bin, with data freshness. Reported status in Bin status logs is a separate source."
      breadcrumb={[{ label: 'Monitoring' }, { label: 'Dustbins' }]}
      label="Dustbins"
      service={dustbinService}
      filterFields={FILTERS}
      columns={COLUMNS}
      emptyTitle="No dustbins registered"
      emptyDescription="Bins appear here once they are added to the monitoring system."
      detail={{
        title: (b) => (b.location ? `${b.name}, ${b.location}` : b.name),
        render: (b) => (
          <DetailList
            items={[
              { label: 'Location', value: b.location || 'No location recorded' },
              { label: 'Last known fill', value: <FillCell bin={b} /> },
              { label: 'Uncollected waste', value: b.uncollected_waste ?? '—' },
              { label: 'Load type', value: b.load_type },
              { label: 'Coordinates', value: <LocationQuality bin={b} /> },
              { label: 'Data freshness', value: <FreshnessIndicator timestamp={b.last_updated} /> },
            ]}
          />
        ),
      }}
    />
  );
}
