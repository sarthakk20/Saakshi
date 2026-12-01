"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

function initial(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || "?";
}

function statusStyle(status?: string) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    accepted: "bg-green-100 text-green-700",
    settled: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    disputed: "bg-red-100 text-red-700",
  };
  return styles[status?.toLowerCase() ?? ""] ?? "bg-gray-100 text-gray-600";
}

export default function DashboardPage() {
  const { id } = useParams();

  const [nets, setNets] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);

//   useEffect(() => {
//     async function load() {
//       const netsRes = await fetch(`/api/households/${id}/nets`);
//       const proposalsRes = await fetch(`/api/households/${id}/proposals`);
//       setNets(await netsRes.json());
//       setProposals(await proposalsRes.json());
//     }
//     load();
//   }, [id]);


return (
  <main className="min-h-screen ">
    <div className="max-w-md mx-auto px-4 pt-6 pb-24">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm text-gray-500">Welcome back 👋</p>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      </div>

      {/* Add Evidence button */}
      <Link
        href={`/households/${id}/evidence/new`}
        className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition active:scale-95"
      >
        <span className="text-xl leading-none">+</span>
        Add Evidence
      </Link>

      {/* Nets */}
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Nets
        </h2>

        {nets.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
            All settled up 🎉
          </div>
        ) : (
          <div className="divide-y divide-gray-100 rounded-2xl bg-white shadow-sm">
            {nets.map((n, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600">
                    {initial(n.name)}
                  </div>
                  <span className="font-medium text-gray-800">{n.name}</span>
                </div>

                <span
                  className={`font-semibold ${
                    n.net >= 0 ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {n.net >= 0 ? "+" : "-"}₹{Math.abs(n.net)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent proposals */}
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Recent proposals
        </h2>

        {proposals.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400 shadow-sm">
            No proposals yet. Tap "Add Evidence" to start.
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
              >
                <div className="min-w-0 pr-3">
                  <p className="truncate font-medium text-gray-800">
                    {p.description}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusStyle(
                      p.status
                    )}`}
                  >
                    {p.status}
                  </span>
                </div>

                <p className="text-lg font-bold text-gray-900">₹{p.amount}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  </main>
);
}
