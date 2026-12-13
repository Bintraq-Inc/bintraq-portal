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
}

function StateShell({ icon, title, description, actions, role, compact }: StateShellProps): ReactElement {
  return (
    <div
      role={role}
      className={`flex flex-col items-center justify-center text-center ${compact ? 'px-4 py-8' : 'px-6 py-14'}`}
    >
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-canvas text-ink-700">{icon}</div>
      <h2 className="text-base font-semibold text-ink-950">{title}</h2>
      {description && <p className="mt-1 max-w-md text-sm text-ink-700">{description}</p>}
      {actions && <div className="mt-4 flex flex-wrap justify-center gap-2">{actions}</div>}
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
      icon={<Inbox className="size-6" aria-hidden="true" />}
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
      icon={<SearchX className="size-6" aria-hidden="true" />}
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
      compact={compact}
      icon={
        offline ? (
          <WifiOff className="size-6" aria-hidden="true" />
        ) : (
          <AlertTriangle className="size-6 text-danger" aria-hidden="true" />
        )
      }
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
    <div className="rounded-[10px] border border-line-200 bg-surface">
      <StateShell
        role="alert"
        icon={<Lock className="size-6" aria-hidden="true" />}
        title={title}
        description={description}
        actions={action}
      />
    </div>
  );
}
