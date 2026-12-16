"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type ApiHousehold = {
  id: string;
  name: string;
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
  shares: { userId: string; amountPaise: number; involved: boolean }[];
  actions: {
    actorId: string;
    type: string;
    payload: { version?: number } | null;
  }[];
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

async function readApi<T>(url: string, fallback: string): Promise<T> {
  const response = await fetch(url);
  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(result.error?.message || fallback);
  }

  return result.data;
}

const statusStyles: Record<string, string> = {
  PROPOSED: "bg-amber-100 text-amber-700",
  AGREED: "bg-green-100 text-green-700",
  DISPUTED: "bg-red-100 text-red-700",
};

function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

/** An edit starts a new version, so earlier acceptances no longer count. */
function hasAccepted(proposal: ApiProposal, userId: string) {
  const version = Math.max(
    0,
    ...proposal.actions
      .filter((action) => action.type === "EDIT")
      .map((action) => action.payload?.version ?? 0)
  );

  return proposal.actions.some(
    (action) =>
      action.type === "ACCEPT" &&
      action.actorId === userId &&
      (action.payload?.version ?? 0) === version
  );
}

function ProposalCard({
  proposal,
  userId,
  onChanged,
}: {
  proposal: ApiProposal;
  userId: string;
  onChanged: () => Promise<void>;
}) {
  const [disputing, setDisputing] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const myShare = proposal.shares.find(
    (share) => share.userId === userId && share.involved
  );
  const accepted = hasAccepted(proposal, userId);
  const open = proposal.status === "PROPOSED" && Boolean(myShare);

  async function act(body: object) {
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/proposals/${proposal.id}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error?.message || "Could not update proposal.");
      }

      setDisputing(false);
      await onChanged();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Could not update proposal."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="min-w-0 pr-3">
          <p className="truncate font-medium text-gray-800">
            {proposal.spendDraft.merchant ||
              proposal.spendDraft.category ||
              "Household expense"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Paid by {proposal.payer.name}
            {myShare && ` · Your share ${formatRupees(myShare.amountPaise)}`}
          </p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
              statusStyles[proposal.status] ?? "bg-gray-100 text-gray-600"
            }`}
          >
            {proposal.status.toLowerCase()}
          </span>
        </div>

        <p className="shrink-0 text-lg font-bold text-gray-900">
          {proposal.spendDraft.amountPaise !== null
            ? formatRupees(proposal.spendDraft.amountPaise)
            : "Amount unavailable"}
        </p>
      </div>

      {open && !disputing && (
        <div className="mt-3 flex gap-2 border-t border-gray-100 pt-3">
          <button
            type="button"
            disabled={saving || accepted}
            onClick={() => void act({ type: "ACCEPT" })}
            className="flex-1 rounded-xl bg-[#174c38] py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {accepted ? "Waiting for others" : saving ? "Saving..." : "Accept"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => setDisputing(true)}
            className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Dispute
          </button>
        </div>
      )}

      {open && disputing && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void act({ type: "DISPUTE", payload: { reason: reason.trim() } });
          }}
          className="mt-3 border-t border-gray-100 pt-3"
        >
          <label className="block text-xs font-medium text-gray-600">
            Why are you disputing this?
            <textarea
              autoFocus
              rows={2}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 p-2 text-sm text-gray-800 outline-none focus:border-[#548267]"
            />
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDisputing(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !reason.trim()}
              className="rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Sending..." : "Send dispute"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { id: householdId } = useParams<{ id: string }>();

  const [household, setHousehold] = useState<ApiHousehold>();
  const [userId, setUserId] = useState("");
  const [nets, setNets] = useState<ApiBalance[]>([]);
  const [proposals, setProposals] = useState<ApiProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");

    try {
      const [balances, households, proposalList, me] = await Promise.all([
        readApi<{ nets: ApiBalance[] }>(
          `/api/households/${householdId}/balances`,
          "Could not load balances."
        ),
        readApi<ApiHousehold[]>(
          "/api/households",
          "Could not load household members."
        ),
        readApi<ApiProposal[]>(
          `/api/proposals?householdId=${encodeURIComponent(householdId)}`,
          "Could not load proposals."
        ),
        readApi<{ userId: string }>("/api/me", "Could not load your account."),
      ]);

      setHousehold(households.find((item) => item.id === householdId));
      setNets(balances.nets);
      setProposals(proposalList);
      setUserId(me.userId);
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

  const nameOf = (id: string) => {
    const member = household?.members.find((item) => item.userId === id);
    return member?.user.name || member?.user.email || "Member";
  };

  const emptyCard =
    "rounded-2xl bg-white p-6 text-center text-sm text-gray-500 shadow-sm";
  const sectionTitle =
    "mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500";

  return (
    <div className="mx-auto max-w-md px-4 pt-2 pb-24">
      <div className="mb-6">
        <p className="text-sm text-gray-500">Dashboard</p>
        <h1 className="text-2xl font-bold text-gray-900">
          {household?.name ?? "Your household"}
        </h1>
      </div>

      <Link
        href={`/households/${householdId}/evidence/new`}
        className="flex items-center justify-center gap-2 rounded-2xl bg-[#174c38] py-4 font-semibold text-white shadow-lg shadow-black/5 transition hover:bg-[#103b2b] active:scale-95"
      >
        <span className="text-xl leading-none">+</span>
        Add Evidence
      </Link>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDashboard();
            }}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="mt-8">
        <h2 className={sectionTitle}>Who owes whom</h2>

        {loading ? (
          <div className={emptyCard}>Loading balances...</div>
        ) : !error && nets.length === 0 ? (
          <div className={emptyCard}>All settled up</div>
        ) : (
          <div className="divide-y divide-gray-100 rounded-2xl bg-white shadow-sm">
            {nets.map((net) => (
              <div
                key={`${net.fromUserId}-${net.toUserId}`}
                className="flex items-center justify-between gap-3 p-4"
              >
                <span className="font-medium text-gray-800">
                  {nameOf(net.fromUserId)} owes {nameOf(net.toUserId)}
                </span>
                <span className="shrink-0 font-semibold text-red-600">
                  {formatRupees(net.amountPaise)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className={sectionTitle}>Recent proposals</h2>

        {loading ? (
          <div className={emptyCard}>Loading proposals...</div>
        ) : !error && proposals.length === 0 ? (
          <div className={emptyCard}>
            No proposals yet. Tap &quot;Add Evidence&quot; to start.
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userId={userId}
                onChanged={loadDashboard}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
