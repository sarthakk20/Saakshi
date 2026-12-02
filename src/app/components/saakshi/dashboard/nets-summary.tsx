
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

interface Props {
  youAreOwed: number;
  youOwe: number;
  currency: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function NetsSummary({
  youAreOwed,
  youOwe,
  currency,
}: Props) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">
        Nets summary
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowDownLeft className="h-4 w-4 text-emerald-700" />
            You are owed
          </div>

          <p className="text-2xl font-semibold text-emerald-800">
            {formatMoney(youAreOwed, currency)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowUpRight className="h-4 w-4 text-orange-700" />
            You owe
          </div>

          <p className="text-2xl font-semibold text-orange-800">
            {formatMoney(youOwe, currency)}
          </p>
        </div>
      </div>
    </section>
  );
}
