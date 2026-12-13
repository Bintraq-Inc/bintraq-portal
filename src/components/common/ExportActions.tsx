import type { ReactElement } from 'react';
import { Download } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useMutation } from '@/hooks/useMutation';
import { useToast } from '@/hooks/useToast';
import { downloadBlob } from '@/utils/csv';

/** Exports the full filtered dataset (not just the visible page) as CSV. */
export function ExportActions({
  filename,
  filters,
  exportCsv,
}: {
  filename: string;
  filters: Record<string, string>;
  exportCsv: (filters: Record<string, string>) => Promise<Blob>;
}): ReactElement {
  const { notify } = useToast();
  const mutation = useMutation(async () => {
    try {
      const blob = await exportCsv(filters);
      downloadBlob(blob, filename);
      notify('success', 'CSV export is ready and has been downloaded.');
    } catch (error) {
      notify('error', 'The CSV file could not be generated. Try again in a moment.');
      throw error;
    }
  });

  return (
    <Button
      loading={mutation.isPending}
      onClick={() => void mutation.run()}
      icon={<Download className="size-4" aria-hidden="true" />}
    >
      {mutation.isPending ? 'Preparing CSV…' : 'Export CSV'}
    </Button>
  );
}
