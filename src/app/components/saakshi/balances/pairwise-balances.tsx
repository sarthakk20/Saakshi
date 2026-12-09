<<<<<<< HEAD

"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export type PairwiseBalance = {
  id: string;
  from: string;
  to: string;
  amount: number;
};

type Props = {
=======
"use client";

export type PairwiseBalance = {
  fromUserId: string;
  toUserId: string;
  fromName: string;
  toName: string;
  amountPaise: number;
};

type PairwiseBalancesProps = {
>>>>>>> 0e83e19dc645444f4c0bc0f3e74fa79b846e594d
  balances: PairwiseBalance[];
  onSettle: (balance: PairwiseBalance) => void;
};

<<<<<<< HEAD
export default function PairwiseBalances({
  balances,
  onSettle,
}: Props) {
  if (balances.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e6e9e1] bg-white p-8 text-center">
        <p className="font-medium text-[#365443]">
          All settled up!
        </p>
        <p className="mt-2 text-sm text-[#899388]">
          There are no outstanding balances between members.
        </p>
      </div>
    );
=======
function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

export default function PairwiseBalances({ balances, onSettle }: PairwiseBalancesProps) {
  if (balances.length === 0) {
    return <div className="rounded-2xl border border-[#e6e9e1] bg-white p-6 text-sm text-[#718074]">Everyone is settled up.</div>;
>>>>>>> 0e83e19dc645444f4c0bc0f3e74fa79b846e594d
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e6e9e1] bg-white">
<<<<<<< HEAD
      <div className="border-b border-[#edf0e9] px-5 py-4">
        <h3 className="font-semibold text-[#193d2e]">
          Member balances
        </h3>
        <p className="mt-1 text-xs text-[#899388]">
          Outstanding amounts between household members
        </p>
      </div>

      <div className="divide-y divide-[#edf0e9]">
        {balances.map((balance) => (
          <div
            key={balance.id}
            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ec] text-[#477457]">
                {balance.from === "You" ? (
                  <ArrowUpRight size={19} />
                ) : (
                  <ArrowDownLeft size={19} />
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-[#365443]">
                  {balance.from} owes {balance.to}
                </p>
                <p className="mt-1 text-xs text-[#929b91]">
                  Pairwise balance
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <p className="text-base font-semibold text-[#193d2e]">
                ₹{balance.amount.toLocaleString("en-IN")}
              </p>

              <button
                onClick={() => onSettle(balance)}
                className="rounded-full border border-[#dce6d9] px-4 py-2 text-xs font-semibold text-[#174c38] transition hover:bg-[#edf3ec]"
              >
                Settle
              </button>
            </div>
          </div>
        ))}
      </div>
=======
      <div className="border-b border-[#e6e9e1] px-5 py-4"><h2 className="font-semibold text-[#193d2e]">Pairwise balances</h2></div>
      <ul className="divide-y divide-[#eef0eb]">
        {balances.map((balance) => (
          <li key={`${balance.fromUserId}-${balance.toUserId}`} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-medium text-[#193d2e]">{balance.fromName} owes {balance.toName}</p><p className="mt-1 text-sm text-[#718074]">{formatRupees(balance.amountPaise)}</p></div>
            <button type="button" onClick={() => onSettle(balance)} className="rounded-xl bg-[#174c38] px-4 py-2 text-sm font-medium text-white hover:bg-[#123d2d]">Record settlement</button>
          </li>
        ))}
      </ul>
>>>>>>> 0e83e19dc645444f4c0bc0f3e74fa79b846e594d
    </div>
  );
}
