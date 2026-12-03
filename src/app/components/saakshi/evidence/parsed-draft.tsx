
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { EvidenceDraft } from '@/lib/services/pack02';

interface Props {
  draft: EvidenceDraft;
}

export default function ParsedDraft({ draft }: Props) {
  const lowConfidence = draft.confidence < 0.5;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="font-semibold">Parsed Draft</h3>

        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
          lowConfidence
            ? 'bg-amber-100 text-amber-800'
            : 'bg-emerald-100 text-emerald-800'
        }`}>
          Confidence: {(draft.confidence * 100).toFixed(0)}%
        </span>
      </div>

      {lowConfidence && (
        <div className="mb-4 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle size={18} className="shrink-0" />
          Please verify the extracted information.
        </div>
      )}

      {!lowConfidence && (
        <div className="mb-4 flex items-center gap-2 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          Payment parsed successfully
        </div>
      )}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">Amount</p>
          <p className="mt-1 font-semibold">
            {draft.currency} {draft.amount ?? '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Date</p>
          <p className="mt-1 font-semibold">
            {draft.occurredAt || '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Payer</p>
          <p className="mt-1 font-semibold">
            {draft.payerName || 'Not identified'}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">Description</p>
        <p className="mt-1 text-sm font-medium">
          {draft.description || 'Not identified'}
        </p>
      </div>

      {draft.reference && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground">
            UPI reference
          </p>
          <p className="mt-1 text-sm font-medium">
            {draft.reference}
          </p>
        </div>
      )}
    </div>
  );
}
