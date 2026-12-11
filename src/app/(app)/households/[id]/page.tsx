"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type ApiHousehold = {
  id: string;
  members: {
    userId: string;
    user: {
      name: string | null;
      email: string;
    };
  }[];
};

type ApiBalance = {
  fromUserId: string;
  toUserId: string;
  amountPaise: number;
};

type ApiProposal = {
  id: string;
  status: string;
  evidence: {
    createdAt: string;
  };
  payer: {
    id: string;
    name: string;
  };
  spendDraft: {
    amountPaise: number | null;
    merchant: string | null;
    category: string | null;
  };
};

type ApiResponse<T> = {
  ok: boolean;
  data: T;
  error?: { message?: string };
};

type Net = {
  id: string;
  fromName: string;
  toName: string;
  amountPaise: number;
};

function initial(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || "?";
}

function statusStyle(status?: string) {
  const styles: Record<string, string> = {
    PROPOSED: "bg-amber-100 text-amber-700",
    AGREED: "bg-green-100 text-green-700",
    DISPUTED: "bg-red-100 text-red-700",
  };

  return styles[status ?? ""] ?? "bg-gray-100 text-gray-600";
}

function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

export default function DashboardPage() {
  const { id: householdId } = useParams<{ id: string }>();

  const [nets, setNets] = useState<Net[]>([]);
  const [proposals, setProposals] = useState<ApiProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!householdId) return;

    setLoading(true);
    setError("");

    try {
      const [
        balancesResponse,
        householdsResponse,
        proposalsResponse,
      ] = await Promise.all([
        fetch(`/api/households/${householdId}/balances`),
        fetch("/api/households"),
        fetch(`/api/proposals?householdId=${encodeURIComponent(householdId)}`),
      ]);

      const balancesResult: ApiResponse<{
        nets: ApiBalance[];
        pendingProposals: number;
      }> = await balancesResponse.json();

      const householdsResult: ApiResponse<ApiHousehold[]> =
        await householdsResponse.json();

      const proposalsResult: ApiResponse<ApiProposal[]> =
        await proposalsResponse.json();

      if (!balancesResponse.ok || !balancesResult.ok) {
        throw new Error(
          balancesResult.error?.message || "Could not load balances."
        );
      }

      if (!householdsResponse.ok || !householdsResult.ok) {
        throw new Error(
          householdsResult.error?.message || "Could not load household members."
        );
      }

      if (!proposalsResponse.ok || !proposalsResult.ok) {
        throw new Error(
          proposalsResult.error?.message || "Could not load proposals."
        );
      }

      const household = householdsResult.data.find(
        (item) => item.id === householdId
      );

      const names = new Map(
        household?.members.map((member) => [
          member.userId,
          member.user.name || member.user.email || "Member",
        ]) ?? []
      );

                  setNets(
        balancesResult.data.nets.map((balance) => ({
          id: `${balance.fromUserId}-${balance.toUserId}`,
          fromName: names.get(balance.fromUserId) || "Member",
          toName: names.get(balance.toUserId) || "Member",
          amountPaise: balance.amountPaise,
        }))
      );

      setProposals(proposalsResult.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [householdId]);

  useEffect(() => {
    // Start the initial asynchronous dashboard request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-md px-4 pt-6 pb-24">
               <div className="mb-6">
          <p className="text-sm text-gray-500">Welcome back</p>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h1>

          <nav
            aria-label="Household navigation"
            className="mt-5 flex flex-wrap gap-2"
          >
            <Link
              href={`/households/${householdId}`}
              aria-current="page"
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
            >
              Dashboard
            </Link>

            <Link
              href={`/households/${householdId}/balances`}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Balances
            </Link>

            <Link
              href={`/households/${householdId}/briefs`}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Briefs
            </Link>
          </nav>
        </div>

        <Link
          href={`/households/${householdId}/evidence/new`}
          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition active:scale-95"
        >
          <span className="text-xl leading-none">+</span>
          Add Evidence
        </Link>

        {error && (
          <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Nets
          </h2>

          {loading ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
              Loading balances...
            </div>
          ) : !error && nets.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
              All settled up
            </div>
          ) : (
            <div className="divide-y divide-gray-100 rounded-2xl bg-white shadow-sm">
              {nets.map((net) => (
                <div
                  key={net.id}
                  className="flex items-center justify-between p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600">
                      {initial(net.fromName)}
                    </div>
                    <span className="font-medium text-gray-800">
                      {net.fromName} owes {net.toName}
                    </span>
                  </div>

                  <span className="font-semibold text-red-500">
                    {formatRupees(net.amountPaise)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Recent proposals
          </h2>

          {loading ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
              Loading proposals...
            </div>
          ) : !error && proposals.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
              No proposals yet. Tap &quot;Add Evidence&quot; to start.
            </div>
          ) : (
            <div className="space-y-3">
              {proposals.map((proposal) => (
                <div
                  key={proposal.id}
                  className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium text-gray-800">
                      {proposal.spendDraft.merchant ||
                        proposal.spendDraft.category ||
                        "Household expense"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Paid by {proposal.payer.name}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle(
                        proposal.status
                      )}`}
                    >
                      {proposal.status}
                    </span>
                  </div>

                  <p className="text-lg font-bold text-gray-900">
                    {proposal.spendDraft.amountPaise !== null
                      ? formatRupees(proposal.spendDraft.amountPaise)
                      : "Amount unavailable"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}