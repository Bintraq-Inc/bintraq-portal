import type { ReactElement } from 'react';
import { MailCheck } from 'lucide-react';

import { Button } from '@/components/common/Button';
import type { Column } from '@/components/common/DataTable';
import { TruncatedText } from '@/components/common/DataTable';
import type { FilterField } from '@/components/common/FilterToolbar';
import { DetailList } from '@/components/common/RecordDetailDrawer';
import { StatusBadge } from '@/components/common/StatusBadge';
import { RecordListPage } from '@/components/features/RecordListPage';
import { useAuth } from '@/hooks/useAuth';
import { useMutation } from '@/hooks/useMutation';
import { useToast } from '@/hooks/useToast';
import { markMessageRead, messageService } from '@/services/resources';
import type { MessageType, PortalMessage } from '@/types/Records.types';
import { formatJubaDateTime, formatPhone } from '@/utils/formatters';

const FILTERS: FilterField[] = [
  { key: 'phone', label: 'Related phone', type: 'text', placeholder: 'e.g. +256…' },
  {
    key: 'is_read',
    label: 'Read state',
    type: 'select',
    options: [
      { value: 'false', label: 'Unread' },
      { value: 'true', label: 'Read' },
    ],
  },
  { key: 'date_from', label: 'Received from', type: 'date' },
  { key: 'date_to', label: 'Received to', type: 'date' },
];

const TYPE_LABELS: Record<MessageType, string> = {
  scheduled: 'Scheduled pickup',
  missed: 'Missed pickup',
  subscription: 'Subscription',
};

function ReadBadge({ read }: { read: boolean }): ReactElement {
  return <StatusBadge tone={read ? 'neutral' : 'info'} label={read ? 'Read' : 'Unread'} />;
}

function MarkReadAction({ message, onDone }: { message: PortalMessage; onDone: () => void }): ReactElement | null {
  const { can } = useAuth();
  const { notify } = useToast();
  const mutation = useMutation(async () => {
    await markMessageRead(message.id);
    return true;
  });

  if (message.is_read || !can('records.edit')) return null;

  return (
    <Button
      size="sm"
      variant="ghost"
      loading={mutation.isPending}
      aria-label={`Mark message ${message.id} as read`}
      icon={<MailCheck className="size-4" aria-hidden="true" />}
      onClick={() =>
        void mutation.run().then((done) => {
          if (done) {
            notify('success', 'Message marked as read.');
            onDone();
          } else {
            notify('error', 'The message could not be marked as read. Try again.');
          }
        })
      }
    >
      Mark read
    </Button>
  );
}

/** Message inbox for one message type. Only read state exists; there is no delivery status. */
export function MessagesPage({ messageType }: { messageType: MessageType }): ReactElement {
  const typeLabel = TYPE_LABELS[messageType];
  const columns: Column<PortalMessage>[] = [
    { key: 'type', header: 'Type', render: () => typeLabel },
    {
      key: 'phone',
      header: 'Related phone',
      render: (r) => <span className="tabular-nums">{formatPhone(r.phone)}</span>,
    },
    { key: 'content', header: 'Message', render: (r) => <TruncatedText value={r.content} maxWidth="max-w-md" /> },
    {
      key: 'created',
      header: 'Received (Africa/Juba)',
      render: (r) => <span className="tabular-nums">{formatJubaDateTime(r.created_at)}</span>,
    },
    { key: 'read', header: 'Read state', render: (r) => <ReadBadge read={r.is_read} /> },
  ];

  return (
    <RecordListPage<PortalMessage>
      title={`${typeLabel} messages`}
      description="Messages raised by resident activity. Track which ones staff have read."
      breadcrumb={[{ label: 'Communications' }, { label: `${typeLabel} messages` }]}
      label={`${typeLabel} messages`}
      service={messageService}
      fixedFilters={{ message_type: messageType }}
      filterFields={FILTERS}
      columns={columns}
      emptyTitle="No messages"
      emptyDescription={`${typeLabel} messages will appear here when residents act.`}
      detail={{
        title: (r) => `${typeLabel} message #${r.id}`,
        render: (r) => (
          <DetailList
            items={[
              { label: 'Type', value: typeLabel },
              { label: 'Related phone', value: formatPhone(r.phone) },
              { label: 'Received (Africa/Juba)', value: formatJubaDateTime(r.created_at) },
              { label: 'Read state', value: <ReadBadge read={r.is_read} /> },
              { label: 'Message', value: r.content },
            ]}
          />
        ),
      }}
      renderActions={(row, { refetch }) => <MarkReadAction message={row} onDone={refetch} />}
    />
  );
}
