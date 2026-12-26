import { useContext, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Eye, Loader2, RefreshCw } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { DataTable } from '@/components/common/DataTable';
import type { Column } from '@/components/common/DataTable';
import { ExportActions } from '@/components/common/ExportActions';
import { ActiveFilterChips, FilterToolbar } from '@/components/common/FilterToolbar';
import type { FilterField } from '@/components/common/FilterToolbar';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { RecordDetailDrawer } from '@/components/common/RecordDetailDrawer';
import { EmptyState, ErrorState, NoResultsState, PermissionNotice } from '@/components/common/States';
import { AttentionRefreshContext } from '@/contexts/attentionContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useQuery } from '@/hooks/useQuery';
import { useUrlFilters } from '@/hooks/useUrlFilters';
import type { ResourceService } from '@/services/resourceService';
import { formatJubaTime } from '@/utils/formatters';
import { getPageSize } from '@/utils/preferences';

export interface RowContext {
  /** Reloads this list and the bell counts. */
  refetch: () => void;
}

export interface RecordListPageProps<T extends { id: number }> {
  title: string;
  description: string;
  /** Plural noun used in accessible names, e.g. "Scheduled pickups". */
  label: string;
  service: ResourceService<T>;
  filterFields: FilterField[];
  /** Always applied, not user-editable (e.g. message type for a message inbox). */
  fixedFilters?: Record<string, string>;
  columns: Column<T>[];
  emptyTitle: string;
  emptyDescription: string;
  exportFilename?: string;
  renderActions?: (row: T, context: RowContext) => ReactNode;
  detail?: { title: (row: T) => string; render: (row: T) => ReactNode };
}

/**
 * Standard record-management screen: URL-driven filters, table/cards, pagination,
 * export, detail drawer, and every async state (loading, refreshing, empty,
 * no results, error, offline with retained data, forbidden).
 */
export function RecordListPage<T extends { id: number }>({
  title,
  description,
  label,
  service,
  filterFields,
  fixedFilters,
  columns,
  emptyTitle,
  emptyDescription,
  exportFilename,
  renderActions,
  detail,
}: RecordListPageProps<T>): ReactElement {
  useDocumentTitle(title);
  const { filters, page, setFilters, setPage, clear } = useUrlFilters(filterFields.map((f) => f.key));
  const [selected, setSelected] = useState<T | null>(null);
  const hasFilters = Object.keys(filters).length > 0;
  const apiFilters = { ...fixedFilters, ...filters };
  const pageSize = getPageSize();

  const query = useQuery([label, apiFilters, page, pageSize], (signal) =>
    service.list({ page, pageSize, filters: apiFilters }, signal),
  );
  const { data, error, status, updatedAt, refetch } = query;
  const refreshAttention = useContext(AttentionRefreshContext);
  const context: RowContext = {
    refetch: () => {
      refetch();
      refreshAttention();
    },
  };
  // The API answers 404 for a page past the end, e.g. after the last row on it stops matching.
  const pastEnd = page > 1 && error?.kind === 'not_found';

  const actionsFor = (row: T): ReactNode => (
    <>
      {detail && (
        <Button
          size="sm"
          variant="ghost"
          aria-label={`View details: ${detail.title(row)}`}
          icon={<Eye className="size-4" aria-hidden="true" />}
          onClick={() => setSelected(row)}
        >
          View
        </Button>
      )}
      {renderActions?.(row, context)}
    </>
  );
  const hasActions = Boolean(detail || renderActions);

  let body: ReactElement;
  if (pastEnd || (data && data.count > 0 && data.results.length === 0)) {
    body = (
      <EmptyState
        title="This page is past the last record"
        description="The records changed since this page was opened."
        action={<Button onClick={() => setPage(1)}>Go to first page</Button>}
      />
    );
  } else if (!data && status === 'loading') {
    body = <TableSkeleton columns={Math.min(columns.length, 6)} />;
  } else if (!data && error) {
    body =
      error.kind === 'forbidden' ? (
        <PermissionNotice
          title="You cannot view these records"
          description="Your account does not have access to this data. Ask an administrator if you need it."
        />
      ) : (
        <ErrorState
          offline={error.kind === 'network' || error.kind === 'timeout'}
          message={error.message}
          onRetry={refetch}
        />
      );
  } else if (data && data.count === 0) {
    body = hasFilters ? (
      <NoResultsState onClear={clear} />
    ) : (
      <EmptyState title={emptyTitle} description={emptyDescription} />
    );
  } else if (data) {
    body = (
      <>
        <DataTable
          label={label}
          columns={columns}
          rows={data.results}
          getRowKey={(row) => row.id}
          renderActions={hasActions ? actionsFor : undefined}
          refreshing={status === 'refreshing'}
        />
        <Pagination page={page} pageSize={pageSize} total={data.count} onPageChange={setPage} />
      </>
    );
  } else {
    body = <TableSkeleton columns={Math.min(columns.length, 6)} />;
  }

  return (
    <>
      <PageHeader title={title} description={description} count={data?.count} />

      <div className="dash-stack">
        <FilterToolbar
          key={JSON.stringify(filters)}
          fields={filterFields}
          values={filters}
          onApply={setFilters}
          onClear={clear}
        />
        <ActiveFilterChips
          fields={filterFields}
          values={filters}
          onRemove={(key) => {
            const next = { ...filters };
            delete next[key];
            setFilters(next);
          }}
        />

        <section aria-label={label} className="liquid dash-card">
          {(exportFilename && service.exportCsv) || status === 'refreshing' ? (
            <div className="dash-table-bar">
              <p aria-live="polite">
                {status === 'refreshing' && (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Updating results…
                  </>
                )}
              </p>
              {exportFilename && service.exportCsv && (
                <ExportActions filename={exportFilename} filters={apiFilters} exportCsv={service.exportCsv} />
              )}
            </div>
          ) : null}

          {data && error && !pastEnd && (
            <div role="alert" className="notice m-3">
              <p>
                {error.kind === 'network' || error.kind === 'timeout'
                  ? 'You appear to be offline. '
                  : 'These results could not be refreshed. '}
                Showing records from the last successful update
                {updatedAt ? ` at ${formatJubaTime(new Date(updatedAt).toISOString())} (Africa/Juba)` : ''}.
              </p>
              <Button size="sm" onClick={refetch} icon={<RefreshCw className="size-4" aria-hidden="true" />}>
                Retry
              </Button>
            </div>
          )}

          {body}
        </section>
      </div>

      {detail && (
        <RecordDetailDrawer
          open={selected !== null}
          title={selected ? detail.title(selected) : ''}
          onClose={() => setSelected(null)}
        >
          {selected && detail.render(selected)}
        </RecordDetailDrawer>
      )}
    </>
  );
}
