import type { ReactElement, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { findNavItem } from '@/utils/navigation';

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Page actions, placed top-right. */
  action?: ReactNode;
  /** Total record count, only when the API returns a reliable count. */
  count?: number;
}

/**
 * Guide §7: page icon (the same icon as the page's sidebar link), title, one-line
 * description and actions. The breadcrumb lives in the top bar.
 */
export function PageHeader({ title, description, action, count }: PageHeaderProps): ReactElement {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const Icon = findNavItem(user, pathname)?.icon;
  return (
    <div className="dash-page-header">
      <div className="dash-page-title">
        {Icon && (
          <span className="dash-page-icon" aria-hidden="true">
            <Icon size={21} />
          </span>
        )}
        <div>
          <h1>{title}</h1>
          {(description || count !== undefined) && (
            <p>
              {description}
              {count !== undefined && (
                <span className="tabular-nums">
                  {description ? ' · ' : ''}
                  {count.toLocaleString('en-US')} {count === 1 ? 'record' : 'records'}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
      {action && <div className="dash-page-actions">{action}</div>}
    </div>
  );
}
