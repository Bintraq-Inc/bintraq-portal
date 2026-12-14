import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { Button } from '@/components/common/Button';
import { SelectField } from '@/components/common/Field';
import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useToast } from '@/hooks/useToast';
import { API_BASE_URL } from '@/services/apiClient';
import type { Permission } from '@/types/Auth.types';
import { JUBA_TIME_ZONE } from '@/utils/formatters';
import { FRESHNESS_RECENT_MAX_MINUTES, FRESHNESS_STALE_MAX_MINUTES } from '@/utils/freshness';
import { ROLE_LABELS } from '@/utils/roleRouting';
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, getPageSize, resetPreferences, setPageSize } from '@/utils/preferences';

const PERMISSION_LABELS: Record<Permission, string> = {
  'records.edit': 'Edit records and change statuses',
  'records.delete': 'Delete records',
  'monitoring.view': 'View dustbins and bin status logs',
  'billing.manage': 'Manage subscriptions, payments and billing exports',
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}): ReactElement {
  return (
    <section aria-label={title} className="rounded-[10px] border border-line-200 bg-surface">
      <div className="border-b border-line-200 px-4 py-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-[13px] text-ink-500">{description}</p>
      </div>
      <div className="px-4 py-4">{children}</div>
    </section>
  );
}

function InfoList({ items }: { items: Array<{ label: string; value: ReactNode }> }): ReactElement {
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-medium text-ink-500">{item.label}</dt>
          <dd className="mt-0.5 break-words text-sm text-ink-950">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Account and regional info are read-only; there is no settings API yet.
 * Rows per page is the only editable value and it is stored in this browser.
 */
export function SettingsPage(): ReactElement {
  useDocumentTitle('Settings');
  const { user } = useAuth();
  const { notify } = useToast();
  const [pageSize, setPageSizeState] = useState(getPageSize);

  const handlePageSize = (value: number) => {
    setPageSize(value);
    setPageSizeState(value);
    notify('success', `Tables will show ${value} rows per page on this device.`);
  };

  const handleReset = () => {
    resetPreferences();
    setPageSizeState(DEFAULT_PAGE_SIZE);
    notify('success', 'Display preferences reset on this device.');
  };

  return (
    <>
      <PageHeader title="Settings" description="Your account, regional conventions and display preferences." />
      <div className="space-y-6">
        <Section title="Account" description="Managed by an administrator. Contact them to change your role.">
          <InfoList
            items={[
              { label: 'Username', value: user?.username },
              { label: 'Role', value: user ? (ROLE_LABELS[user.role] ?? user.role) : '' },
              {
                label: 'What your role allows',
                value:
                  user && user.permissions.length > 0 ? (
                    <ul className="list-disc space-y-1 pl-5">
                      {user.permissions.map((p) => (
                        <li key={p}>{PERMISSION_LABELS[p]}</li>
                      ))}
                    </ul>
                  ) : (
                    'View records only'
                  ),
              },
            ]}
          />
        </Section>

        <Section
          title="Display preferences"
          description="Saved in this browser only. They do not follow you to other devices."
        >
          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Rows per page"
              className="w-48"
              value={String(pageSize)}
              options={PAGE_SIZE_OPTIONS.map((n) => ({ value: String(n), label: `${n} rows` }))}
              onChange={(e) => handlePageSize(Number(e.target.value))}
            />
            <Button onClick={handleReset}>Reset to defaults</Button>
          </div>
        </Section>

        <Section title="Region and formats" description="Fixed for the Juba deployment.">
          <InfoList
            items={[
              { label: 'Time zone', value: JUBA_TIME_ZONE },
              { label: 'Date and time format', value: 'YYYY-MM-DD HH:mm' },
              { label: 'Phone numbers', value: '7–15 digits with an optional leading +' },
              {
                label: 'Currency',
                value: 'Shown as the currency code returned by the API (UGX until pricing is approved).',
              },
            ]}
          />
        </Section>

        <Section title="Data connection" description="Set by the deployment, not editable here.">
          <InfoList
            items={[
              { label: 'API base URL', value: <code>{API_BASE_URL}</code> },
              {
                label: 'Sensor data freshness',
                value: `Recent within ${FRESHNESS_RECENT_MAX_MINUTES} minutes, stale up to ${FRESHNESS_STALE_MAX_MINUTES / 60} hours, then offline. Provisional until the backend defines thresholds.`,
              },
            ]}
          />
        </Section>
      </div>
    </>
  );
}
