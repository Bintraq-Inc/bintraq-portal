import type { ReactElement, ReactNode } from 'react';
import { AlertTriangle, Inbox, Lock, SearchX, WifiOff } from 'lucide-react';

import { Button } from '@/components/common/Button';

interface StateShellProps {
  icon: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
  role?: 'status' | 'alert';
  compact?: boolean;
  alert?: boolean;
}

/** Empty state (guide §8.8): centred, leaf icon, ink heading, one muted sentence. */
function StateShell({ icon, title, description, actions, role, compact, alert }: StateShellProps): ReactElement {
  return (
    <div role={role} className={`dash-empty${compact ? ' compact' : ''}${alert ? ' alert' : ''}`}>
      {icon}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actions && <div>{actions}</div>}
    </div>
  );
}

/** No records exist at all (not a filter mismatch). */
export function EmptyState({
  title,
  description,
  action,
  compact,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}): ReactElement {
  return (
    <StateShell
      role="status"
      compact={compact}
      icon={<Inbox size={32} aria-hidden="true" />}
      title={title}
      description={description}
      actions={action}
    />
  );
}

/** Filters are active but nothing matches. */
export function NoResultsState({ onClear }: { onClear: () => void }): ReactElement {
  return (
    <StateShell
      role="status"
      icon={<SearchX size={32} aria-hidden="true" />}
      title="No records match the active filters"
      description="Try different values or clear the filters to see every record."
      actions={<Button onClick={onClear}>Clear filters</Button>}
    />
  );
}

export function ErrorState({
  title = 'Could not load this data',
  message,
  offline = false,
  onRetry,
  compact,
}: {
  title?: string;
  message?: string;
  offline?: boolean;
  onRetry?: () => void;
  compact?: boolean;
}): ReactElement {
  return (
    <StateShell
      role="alert"
      alert={!offline}
      compact={compact}
      icon={offline ? <WifiOff size={32} aria-hidden="true" /> : <AlertTriangle size={32} aria-hidden="true" />}
      title={offline ? 'You appear to be offline' : title}
      description={message ?? 'Something went wrong while loading. Your filters have been kept.'}
      actions={
        onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}

/** Shown when the user lacks access or the session has ended. */
export function PermissionNotice({
  title = 'You do not have access to this page',
  description = 'Your account role does not include this area. Ask an administrator if you need access.',
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}): ReactElement {
  return (
    <div className="liquid">
      <StateShell
        role="alert"
        icon={<Lock size={32} aria-hidden="true" />}
        title={title}
        description={description}
        actions={action}
      />
    </div>
  );
}
