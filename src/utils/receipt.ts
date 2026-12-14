import { downloadBlob } from '@/utils/csv';
import { formatAmount, formatJubaDateTime } from '@/utils/formatters';

export interface ReceiptData {
  /** e.g. "Subscription" or "Pickup payment". */
  kind: string;
  /** Stable receipt number, e.g. SUB-12. */
  number: string;
  phone: string;
  description: string;
  amount: string | number;
  currency: string;
  /** Extra label/value rows such as plan or period. */
  details: { label: string; value: string }[];
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** Builds a self-contained, printable HTML receipt and downloads it. */
export function downloadReceipt(receipt: ReceiptData): void {
  const rows = [
    { label: 'Receipt no.', value: receipt.number },
    { label: 'Type', value: receipt.kind },
    { label: 'Phone', value: receipt.phone },
    { label: 'For', value: receipt.description },
    ...receipt.details,
    { label: 'Amount', value: formatAmount(receipt.amount, receipt.currency) },
    { label: 'Issued (Africa/Juba)', value: formatJubaDateTime(new Date().toISOString()) },
  ]
    .map((r) => `<tr><th>${escapeHtml(r.label)}</th><td>${escapeHtml(r.value)}</td></tr>`)
    .join('');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Receipt ${escapeHtml(
    receipt.number,
  )}</title><style>body{font-family:Inter,Arial,sans-serif;max-width:480px;margin:32px auto;color:#111}h1{font-size:20px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px;border-bottom:1px solid #ddd;font-size:14px}th{width:40%;color:#555}</style></head><body><h1>Bintraq receipt</h1><table>${rows}</table></body></html>`;
  downloadBlob(new Blob([html], { type: 'text/html' }), `receipt-${receipt.number}.html`);
}
