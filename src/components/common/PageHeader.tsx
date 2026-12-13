import type { ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumb?: Crumb[];
  /** Primary action, always placed top-right. */
  action?: ReactNode;
  /** Total record count, only when the API returns a reliable count. */
  count?: number;
}

export function PageHeader({ title, description, breadcrumb, action, count }: PageHeaderProps): ReactElement {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1">
            <ol className="flex flex-wrap items-center gap-1 text-[13px] text-ink-500">
              {breadcrumb.map((crumb, i) => (
                <li key={crumb.label} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3.5" aria-hidden="true" />}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-brand-700 hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="text-2xl font-semibold text-ink-950 md:text-[28px] md:leading-9">{title}</h1>
        {(description || count !== undefined) && (
          <p className="mt-1 text-sm text-ink-700">
            {description}
            {count !== undefined && (
              <span className="tabular-nums text-ink-500">
                {description ? ' · ' : ''}
                {count.toLocaleString('en-US')} {count === 1 ? 'record' : 'records'}
              </span>
            )}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
