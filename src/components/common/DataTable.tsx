import type { ReactElement, ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
  /** Extra classes for the cell, e.g. a max width for long text. */
  cellClassName?: string;
}

export interface DataTableProps<T> {
  /** Accessible name for the table and its scroll region. */
  label: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => number | string;
  /** Rightmost actions column. */
  renderActions?: (row: T) => ReactNode;
  /** Dims rows during a background refresh. */
  refreshing?: boolean;
}

/**
 * Dense table on >=768px (labeled horizontal-scroll region, sticky identifier column).
 * Below 768px each record renders as a summary card using the same columns.
 */
export function DataTable<T>({
  label,
  columns,
  rows,
  getRowKey,
  renderActions,
  refreshing = false,
}: DataTableProps<T>): ReactElement {
  const [first, ...rest] = columns;
  return (
    <div aria-busy={refreshing} className={refreshing ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
      <div
        role="region"
        aria-label={`${label}, scrolls horizontally`}
        tabIndex={0}
        className="hidden overflow-x-auto md:block"
      >
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="border-b border-line-200 bg-canvas">
              {columns.map((c, i) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`px-4 py-3 text-[13px] font-semibold text-ink-700 ${c.align === 'right' ? 'text-right' : ''} ${i === 0 ? 'sticky left-0 bg-canvas' : ''}`}
                >
                  {c.header}
                </th>
              ))}
              {renderActions && (
                <th scope="col" className="px-4 py-3 text-right text-[13px] font-semibold text-ink-700">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-200">
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="group h-14 hover:bg-brand-050/60">
                {columns.map((c, i) => (
                  <td
                    key={c.key}
                    className={`whitespace-nowrap px-4 py-2 align-middle ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${i === 0 ? 'sticky left-0 bg-surface font-medium group-hover:bg-brand-050' : ''} ${c.cellClassName ?? ''}`}
                  >
                    {c.render(row)}
                  </td>
                ))}
                {renderActions && (
                  <td className="px-4 py-2 text-right align-middle">
                    <div className="flex justify-end gap-1">{renderActions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line-200 md:hidden" aria-label={label}>
        {rows.map((row) => (
          <li key={getRowKey(row)} className="space-y-3 px-4 py-4">
            <div className="font-medium text-ink-950">{first.render(row)}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              {rest.map((c) => (
                <div key={c.key} className="min-w-0">
                  <dt className="text-xs text-ink-500">{c.header}</dt>
                  <dd className="break-words text-sm text-ink-950">{c.render(row)}</dd>
                </div>
              ))}
            </dl>
            {renderActions && <div className="flex flex-wrap gap-2">{renderActions(row)}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Truncates long text while keeping the full value available on hover/focus. */
export function TruncatedText({ value, maxWidth = 'max-w-xs' }: { value: string; maxWidth?: string }): ReactElement {
  return (
    <span className={`block truncate ${maxWidth}`} title={value}>
      {value}
    </span>
  );
}
