"use client";

import { useCallback, useEffect, useState } from "react";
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
  const { id: householdId } = useParams<{ id: string }>();
  const [balances, setBalances] = useState<PairwiseBalance[]>([]);
  const [selectedBalance, setSelectedBalance] = useState<PairwiseBalance | null>(null);
  const [pendingProposals, setPendingProposals] = useState(0);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBalances = useCallback(async () => {
    if (!householdId) return;
    setLoading(true);
    setError("");
    try {
      const [balancesResponse, householdsResponse, meResponse] = await Promise.all([
        fetch(`/api/households/${householdId}/balances`),
        fetch("/api/households"),
        fetch("/api/me"),
      ]);
      const balancesResult = await balancesResponse.json();
      const householdsResult = await householdsResponse.json();
      const meResult = await meResponse.json();
      if (!balancesResponse.ok || !balancesResult.ok) throw new Error(balancesResult.error?.message || "Could not load balances.");
      if (!householdsResponse.ok || !householdsResult.ok) throw new Error(householdsResult.error?.message || "Could not load household members.");
      if (!meResponse.ok || !meResult.ok) throw new Error(meResult.error?.message || "Could not load your account.");

      const household = (householdsResult.data as ApiHousehold[]).find((item) => item.id === householdId);
      const names = new Map(household?.members.map((member) => [member.userId, member.user?.name || member.user?.email || "Member"]) ?? []);
      const data = balancesResult.data as { nets: ApiBalance[]; pendingProposals: number };
      const currentUserId = meResult.data.userId as string;
      setBalances(data.nets.map((balance) => ({ ...balance, fromName: names.get(balance.fromUserId) || "Member", toName: names.get(balance.toUserId) || "Member" })));
      setPendingProposals(data.pendingProposals);
      setCurrentUserId(currentUserId);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load balances.");
    } finally {
      setLoading(false);
    }
  }, [householdId]);

  useEffect(() => { void loadBalances(); }, [loadBalances]);

  async function handleSettlement(amountPaise: number) {
    if (!selectedBalance) return;
    const response = await fetch("/api/settlements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ householdId, fromUserId: selectedBalance.fromUserId, toUserId: selectedBalance.toUserId, amountPaise }),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error?.message || "Could not record the settlement.");
    await loadBalances();
  }

  const youAreOwed = balances.filter((item) => item.toUserId === currentUserId).reduce((total, item) => total + item.amountPaise, 0);
  const youOwe = balances.filter((item) => item.fromUserId === currentUserId).reduce((total, item) => total + item.amountPaise, 0);
  const formatRupees = (amountPaise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amountPaise / 100);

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
          <div className="rounded-2xl bg-[#174c38] p-6 text-white"><div className="flex items-center gap-2 text-sm text-white/70"><ArrowDownLeft size={17} />You are owed</div><p className="mt-4 text-3xl font-semibold">{formatRupees(youAreOwed)}</p></div>
          <div className="rounded-2xl border border-[#e6e9e1] bg-white p-6"><div className="flex items-center gap-2 text-sm text-[#899388]"><ArrowUpRight size={17} />You owe</div><p className="mt-4 text-3xl font-semibold text-[#193d2e]">{formatRupees(youOwe)}</p></div>
          <div className="rounded-2xl border border-[#e6e9e1] bg-white p-6"><p className="text-sm text-[#899388]">Pending proposals</p><p className="mt-4 text-3xl font-semibold text-[#193d2e]">{pendingProposals}</p></div>
        </section>
        <section className="mt-9">{loading ? <p className="text-sm text-[#718074]">Loading balances…</p> : error ? <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : <PairwiseBalances balances={balances} onSettle={setSelectedBalance} />}</section>
        <SettleForm balance={selectedBalance} onClose={() => setSelectedBalance(null)} onConfirm={handleSettlement} />
      </div>
    </main>
  );
}
