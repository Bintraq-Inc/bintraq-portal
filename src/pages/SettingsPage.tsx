import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Database, Globe2, Monitor, Moon, Palette, Sun, UserRound } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { SelectField } from '@/components/common/Field';
import { PageHeader } from '@/components/common/PageHeader';
import { Panel } from '@/components/common/Panel';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useToast } from '@/hooks/useToast';
import { API_BASE_URL } from '@/services/apiClient';
import type { Permission } from '@/types/Auth.types';
import { JUBA_TIME_ZONE } from '@/utils/formatters';
import { FRESHNESS_RECENT_MAX_MINUTES, FRESHNESS_STALE_MAX_MINUTES } from '@/utils/freshness';
import { ROLE_LABELS } from '@/utils/roleRouting';
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, getPageSize, resetPreferences, setPageSize } from '@/utils/preferences';
import { resetTheme, useTheme } from '@/utils/theme';
import type { ThemeChoice } from '@/utils/theme';

const PERMISSION_LABELS: Record<Permission, string> = {
  'records.edit': 'Edit records and change statuses',
  'records.delete': 'Delete records',
  'monitoring.view': 'View dustbins and bin status logs',
  'messages.mark_read': 'Mark messages as read',
  'billing.manage': 'Manage subscriptions, payments and billing exports',
};

const THEME_CHOICES: Array<{ value: ThemeChoice; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Same as device', icon: Monitor },
];

function InfoList({ items }: { items: Array<{ label: string; value: ReactNode }> }): ReactElement {
  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[13px] text-muted">{item.label}</dt>
          <dd className="m-0 mt-0.5 text-sm [overflow-wrap:anywhere]">{item.value}</dd>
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
  const [theme, setTheme] = useTheme();

  const handlePageSize = (value: number) => {
    setPageSize(value);
    setPageSizeState(value);
    notify('success', `Tables will show ${value} rows per page on this device.`);
  };

  const handleReset = () => {
    resetPreferences();
    resetTheme();
    setPageSizeState(DEFAULT_PAGE_SIZE);
    notify('success', 'Display preferences reset on this device.');
  };

  return (
    <>
      <PageHeader title="Settings" description="Your account, regional conventions and display preferences." />
      <div className="dash-stack">
        <Panel
          title="Account"
          description="Managed by an administrator. Contact them to change your role."
          icon={<UserRound size={17} />}
        >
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
        </Panel>

        <Panel
          title="Display preferences"
          description="Saved in this browser only. They do not follow you to other devices."
          icon={<Palette size={17} />}
          tone="lime"
        >
          <fieldset className="m-0 mb-5 border-0 p-0">
            <legend className="dash-label">Theme</legend>
            <div className="dash-choices">
              {THEME_CHOICES.map((choice) => (
                <label key={choice.value} className="dash-choice">
                  <input
                    type="radio"
                    name="theme"
                    value={choice.value}
                    checked={theme === choice.value}
                    onChange={() => setTheme(choice.value)}
                  />
                  <choice.icon size={16} aria-hidden="true" />
                  {choice.label}
                </label>
              ))}
            </div>
          </fieldset>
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
        </Panel>

        <Panel
          title="Region and formats"
          description="Fixed for the Juba deployment."
          icon={<Globe2 size={17} />}
          tone="teal"
        >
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
        </Panel>

        <Panel
          title="Data connection"
          description="Set by the deployment, not editable here."
          icon={<Database size={17} />}
          tone="brand"
        >
          <InfoList
            items={[
              { label: 'API base URL', value: <code>{API_BASE_URL}</code> },
              {
                label: 'Sensor data freshness',
                value: `Recent within ${FRESHNESS_RECENT_MAX_MINUTES} minutes, stale up to ${FRESHNESS_STALE_MAX_MINUTES / 60} hours, then offline. Provisional until the backend defines thresholds.`,
              },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
