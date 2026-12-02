
import Link from 'next/link';
import { ArrowUpRight, ReceiptText } from 'lucide-react';
import type { Proposal } from '@/lib/services/pack02';

interface Props {
  proposals: Proposal[];
  householdId: string;
}

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-800',
  ACTIVE: 'bg-emerald-50 text-emerald-800',
  SETTLED: 'bg-muted text-muted-foreground',
  REJECTED: 'bg-red-50 text-red-800',
};

export default function RecentProposals({
  proposals,
  householdId,
}: Props) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Recent proposals
        </h2>

        <Link
          href={`/households/${householdId}/proposals`}
          className="flex items-center gap-1 text-sm font-medium text-emerald-800"
        >
          View all <ArrowUpRight size={16} />
        </Link>
      </div>

      {proposals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <ReceiptText className="mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium">No proposals yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add payment evidence to create your first proposal.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-2xl border border-border bg-card">
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {proposal.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  By {proposal.payerName}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-semibold">
                  {new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: proposal.currency,
                  }).format(proposal.amount)}
                </p>

                <span className={`mt-1 inline-block rounded-full px-2 py-1 text-xs ${statusStyles[proposal.status]}`}>
                  {proposal.status.toLowerCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
