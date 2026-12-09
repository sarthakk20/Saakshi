
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import PairwiseBalances, {
  type PairwiseBalance,
} from "@/components/saakshi/balances/pairwise-balances";
import SettleForm from "@/components/saakshi/balances/settle-form";

// Temporary demonstration data.
// Replace this with the confirmed balances API response.
const initialBalances: PairwiseBalance[] = [
  { id: "1", from: "Rahul", to: "You", amount: 1200 },
  { id: "2", from: "You", to: "Sandhya", amount: 850 },
  { id: "3", from: "Amit", to: "You", amount: 650 },
];

export default function BalancesPage() {
  const [balances, setBalances] = useState(initialBalances);
  const [selectedBalance, setSelectedBalance] =
    useState<PairwiseBalance | null>(null);

  const youAreOwed = balances
    .filter((item) => item.to === "You")
    .reduce((total, item) => total + item.amount, 0);

  const youOwe = balances
    .filter((item) => item.from === "You")
    .reduce((total, item) => total + item.amount, 0);

  const netBalance = youAreOwed - youOwe;

  const handleSettle = (updated: PairwiseBalance) => {
    setBalances((current) =>
      current
        .map((item) =>
          item.id === updated.id ? updated : item
        )
        .filter((item) => item.amount > 0)
    );

    setSelectedBalance(null);
  };

  return (
    <main className="min-h-screen bg-[#fafaf6] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/households"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#718074] hover:text-[#174c38]"
        >
          <ArrowLeft size={17} />
          Back to households
        </Link>

        <div className="mt-8">
          <p className="text-sm font-medium text-[#82977b]">
            SANDHYA'S PACK
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#193d2e]">
            Balances
          </h1>
          <p className="mt-2 text-sm text-[#899388]">
            Understand who owes whom and keep everything settled.
          </p>
        </div>

        {/* Summary cards */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#174c38] p-6 text-white">
            <div className="flex items-center gap-2 text-sm text-white/70">
              <ArrowDownLeft size={17} />
              You are owed
            </div>
            <p className="mt-4 text-3xl font-semibold">
              ₹{youAreOwed.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e9e1] bg-white p-6">
            <div className="flex items-center gap-2 text-sm text-[#899388]">
              <ArrowUpRight size={17} />
              You owe
            </div>
            <p className="mt-4 text-3xl font-semibold text-[#193d2e]">
              ₹{youOwe.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e9e1] bg-white p-6">
            <p className="text-sm text-[#899388]">Your net balance</p>
            <p
              className={`mt-4 text-3xl font-semibold ${
                netBalance >= 0 ? "text-[#477457]" : "text-[#b36b5b]"
              }`}
            >
              {netBalance >= 0 ? "+" : "-"}₹
              {Math.abs(netBalance).toLocaleString("en-IN")}
            </p>
          </div>
        </section>

        {/* Pairwise balances */}
        <section className="mt-9">
          <PairwiseBalances
            balances={balances}
            onSettle={setSelectedBalance}
          />
        </section>

        <SettleForm
          balance={selectedBalance}
          onClose={() => setSelectedBalance(null)}
          onConfirm={handleSettle}
        />
      </div>
    </main>
  );
}
