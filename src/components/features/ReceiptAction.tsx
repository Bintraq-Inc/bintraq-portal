import type { ReactElement } from 'react';
import { Receipt } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { downloadReceipt } from '@/utils/receipt';
import type { ReceiptData } from '@/utils/receipt';

/** Downloads a printable receipt for a billed record. Hidden without billing.manage. */
export function ReceiptAction({ receipt }: { receipt: ReceiptData }): ReactElement | null {
  const { can } = useAuth();
  if (!can('billing.manage')) return null;
  return (
    <Button
      size="sm"
      variant="ghost"
      aria-label={`Download receipt ${receipt.number}`}
      icon={<Receipt className="size-4" aria-hidden="true" />}
      onClick={() => downloadReceipt(receipt)}
    >
      Receipt
    </Button>
  );
}
