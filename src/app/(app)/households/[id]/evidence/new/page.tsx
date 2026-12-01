"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";

export default function AddEvidencePage() {
  const { id } = useParams();
  const router = useRouter();

  const [members, setMembers] = useState<any[]>([]);
  const [tab, setTab] = useState("paste"); // "paste" or "manual"
  const [step, setStep] = useState("input"); // "input" or "confirm"

  const [rawText, setRawText] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [payerId, setPayerId] = useState("");
  const [involved, setInvolved] = useState<string[]>([]);

  const [confidence, setConfidence] = useState<any>({}); // e.g. { amount: 0.3 }
  const [message, setMessage] = useState("");

  // load household members
  useEffect(() => {
    fetch(`/api/households/${id}`)
      .then((res) => res.json())
      .then((data) => setMembers(data.members));
  }, [id]);

  // is this field low confidence? (below 0.5)
  function isLow(field: string) {
    return confidence[field] !== undefined && confidence[field] < 0.5;
  }

  // paste -> get draft
  async function handleParse() {
    try {
      const res = await fetch(`/api/households/${id}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "upi_paste", raw_text: rawText }),
      });

      if (!res.ok) throw new Error("parse failed");
      const data = await res.json();

      setAmount(String(data.draft.amount ?? ""));
      setDescription(data.draft.description ?? "");
      setPayerId(data.draft.payer_id ?? "");
      setInvolved(data.draft.involved_ids ?? []);
      setConfidence(data.confidence ?? {});
      setStep("confirm");
    } catch (err) {
      // parser failed: keep raw text, open manual form prefilled
      setDescription(rawText);
      setTab("manual");
      setStep("confirm");
      setMessage("Could not read the text. Please fill details manually.");
    }
  }

  // check/uncheck a person
  function toggleMember(memberId: string) {
    if (involved.includes(memberId)) {
      setInvolved(involved.filter((m) => m !== memberId));
    } else {
      setInvolved([...involved, memberId]);
    }
  }

  // confirm -> propose
  async function handlePropose() {
    const res = await fetch(`/api/households/${id}/proposals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(amount),
        description,
        payer_id: payerId,
        involved_ids: involved,
        raw_text: rawText,
      }),
    });

    if (res.ok) {
      router.push(`/households/${id}`);
    } else {
      setMessage("Could not create proposal. Try again.");
    }
  }

  // normal input
const box =
  "w-full rounded-xl border border-gray-200 bg-white p-3 text-base text-gray-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

// low confidence input (amber highlight)
const lowBox =
  "w-full rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-base text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-amber-200";

// label style
const label = "mb-1 block text-sm font-medium text-gray-600";

return (
  <main className="min-h-screen">
    <div className="max-w-md mx-auto px-4 pt-6 pb-24">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm md:text-lg text-gray-500">New entry</p>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Add Evidence</h1>
        </div>
        <Link
          href={`/households/${id}`}
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-600 shadow-sm hover:bg-red-500 hover:text-white"
        >
        <X size={20} />
        </Link>
      </div>

      {/* Message banner */}
      {message && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          ⚠️ {message}
        </div>
      )}

      {/* STEP 1: input */}
      {step === "input" && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          {/* Tabs */}
          <div className="mb-4 flex rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setTab("paste")}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                tab === "paste"
                  ? "bg-white text-indigo-600 shadow"
                  : "text-gray-500"
              }`}
            >
              Paste UPI
            </button>
            <button
              onClick={() => setTab("manual")}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                tab === "manual"
                  ? "bg-white text-indigo-600 shadow"
                  : "text-gray-500"
              }`}
            >
              Manual
            </button>
          </div>

          {tab === "paste" ? (
            <div>
              <textarea
                rows={6}
                className={`${box} resize-y min-h-[120px] max-h-[240px]`}
                placeholder="Paste your UPI message here…"
                value={rawText}
                maxLength={500}
                onChange={(e) => setRawText(e.target.value)}
              />
              <button
                onClick={handleParse}
                disabled={!rawText.trim()}
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition active:scale-95 disabled:opacity-50"
              >
                Read payment
              </button>
            </div>
          ) : (
            <div className="py-4 text-center">
              <p className="mb-4 text-sm text-gray-500">
                Fill in the payment details yourself.
              </p>
              <button
                onClick={() => setStep("confirm")}
                className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition active:scale-95"
              >
                Enter details manually
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: confirm */}
      {step === "confirm" && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <label className={label}>Amount (₹)</label>
              <input
                className={isLow("amount") ? lowBox : box}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
              {isLow("amount") && (
                <p className="mt-1 text-xs text-amber-600">Please double-check this</p>
              )}
            </div>

            <div>
              <label className={label}>Description</label>
              <input
                className={isLow("description") ? lowBox : box}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What was it for?"
              />
              {isLow("description") && (
                <p className="mt-1 text-xs text-amber-600">Please double-check this</p>
              )}
            </div>

            <div>
              <label className={label}>Who paid?</label>
              <select
                className={isLow("payer_id") ? lowBox : box}
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
              >
                <option value="">Select payer</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              {isLow("payer_id") && (
                <p className="mt-1 text-xs text-amber-600">Please double-check this</p>
              )}
            </div>
          </div>

          {/* Involved people */}
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <label className={label}>Who is involved?</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {members.map((m) => {
                const selected = involved.includes(m.id);
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => toggleMember(m.id)}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-medium transition active:scale-95 ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-gray-200 bg-white text-gray-600"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                        selected
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {selected ? "✓" : m.name[0]?.toUpperCase()}
                    </span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Buttons */}
          <button
            onClick={handlePropose}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 py-4 font-semibold text-white shadow-lg shadow-indigo-200 transition active:scale-95"
          >
            Propose
          </button>
          <button
            onClick={() => setStep("input")}
            className="w-full text-sm font-medium text-gray-500"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  </main>
);
}