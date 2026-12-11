"use client";

export type PairwiseBalance = {
  fromUserId: string;
  toUserId: string;
  fromName: string;
  toName: string;
  amountPaise: number;
};

type PairwiseBalancesProps = {
  balances: PairwiseBalance[];
  onSettle: (balance: PairwiseBalance) => void;
};

function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

export default function PairwiseBalances({
  balances,
  onSettle,
}: PairwiseBalancesProps) {
  if (balances.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e6e9e1] bg-white p-8 text-center">
        <p className="font-medium text-[#365443]">All settled up!</p>
        <p className="mt-2 text-sm text-[#899388]">
          There are no outstanding balances between members.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6e9e1] bg-white">
      <div className="border-b border-[#e6e9e1] px-5 py-4">
        <h2 className="font-semibold text-[#193d2e]">Pairwise balances</h2>
        <p className="mt-1 text-xs text-[#718074]">
          Outstanding amounts between household members
        </p>
      </div>

      <ul className="divide-y divide-[#eef0eb]">
        {balances.map((balance) => (
          <li
            key={`${balance.fromUserId}-${balance.toUserId}`}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium text-[#193d2e]">
                {balance.fromName} owes {balance.toName}
              </p>
              <p className="mt-1 text-sm text-[#718074]">
                {formatRupees(balance.amountPaise)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSettle(balance)}
              className="rounded-xl bg-[#174c38] px-4 py-2 text-sm font-medium text-white hover:bg-[#123d2d]"
            >
              Record settlement
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
