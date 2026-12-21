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
 * Guide §9.6: one semantic table in a labelled scroll region; hovered rows become
 * a rounded pill. At ≤620px CSS turns each row into a glass card and every cell
 * shows its column name from data-label.
 */
export function DataTable<T>({
  label,
  columns,
  rows,
  getRowKey,
  renderActions,
  refreshing = false,
}: DataTableProps<T>): ReactElement {
  return (
    <div
      role="region"
      aria-label={`${label}, scrolls horizontally`}
      aria-busy={refreshing}
      tabIndex={0}
      className={`table-scroll transition-opacity ${refreshing ? 'opacity-70' : ''}`}
    >
      <table className="dash-cards">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.align === 'right' ? 'dash-number' : undefined}>
                {c.header}
              </th>
            ))}
            {renderActions && (
              <th scope="col" className="dash-number">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={c.header}
                  className={[c.align === 'right' ? 'dash-number' : 'whitespace-nowrap', c.cellClassName]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {c.render(row)}
                </td>
              ))}
              {renderActions && (
                <td className="dash-actions-cell">
                  <div className="dash-row-actions">{renderActions(row)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Truncates long text (up to three lines on phones), keeping the full value available on hover/focus. */
export function TruncatedText({ value, maxWidth = 'max-w-xs' }: { value: string; maxWidth?: string }): ReactElement {
  return (
    <span
      className={`block truncate ${maxWidth} max-[620px]:line-clamp-3 max-[620px]:max-w-none max-[620px]:whitespace-normal`}
      title={value}
    >
      {value}
    </span>
  );
}
