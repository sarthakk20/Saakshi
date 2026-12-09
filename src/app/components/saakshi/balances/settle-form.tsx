<<<<<<< HEAD

"use client";

import { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import type { PairwiseBalance } from "./pairwise-balances";

type Props = {
  balance: PairwiseBalance | null;
  onClose: () => void;
  onConfirm: (balance: PairwiseBalance) => void;
};

export default function SettleForm({
  balance,
  onClose,
  onConfirm,
}: Props) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  if (!balance) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0 || value > balance.amount) {
      return;
    }

    setLoading(true);

    onConfirm({
      ...balance,
      amount: balance.amount - value,
    });

    setLoading(false);
    setAmount("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#fafaf6] p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-[#193d2e]">
            Settle balance
          </h3>

          <button
            onClick={onClose}
            aria-label="Close settlement form"
            className="rounded-full p-2 text-[#718074] hover:bg-[#edf3ec]"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#788579]">
          Record a settlement between {balance.from} and {balance.to}.
        </p>

        <div className="mt-6 rounded-2xl bg-[#edf3ec] p-5">
          <p className="text-xs text-[#718074]">Outstanding balance</p>
          <p className="mt-1 text-2xl font-semibold text-[#174c38]">
            ₹{balance.amount.toLocaleString("en-IN")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="settle-amount"
              className="mb-2 block text-sm font-medium text-[#405747]"
            >
              Amount to settle
            </label>

            <input
              id="settle-amount"
              type="number"
              min="0.01"
              max={balance.amount}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 text-sm text-[#294b3c] outline-none focus:border-[#548267]"
            />
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              !amount ||
              Number(amount) <= 0 ||
              Number(amount) > balance.amount
            }
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#174c38] text-sm font-semibold text-white transition hover:bg-[#103b2b] disabled:opacity-50"
          >
            <CheckCircle2 size={17} />
            {loading ? "Recording..." : "Confirm settlement"}
          </button>
        </form>
=======
"use client";

import { useEffect, useState } from "react";
import type { PairwiseBalance } from "./pairwise-balances";

type SettleFormProps = {
  balance: PairwiseBalance | null;
  onClose: () => void;
  onConfirm: (amountPaise: number) => Promise<void>;
};

export default function SettleForm({ balance, onClose, onConfirm }: SettleFormProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setAmount(balance ? String(balance.amountPaise / 100) : "");
    setError("");
  }, [balance]);

  const selectedBalance = balance;

  if (!selectedBalance) return null;

  async function submit() {
    const activeBalance = selectedBalance;

    if (!activeBalance) return;

    const amountPaise = Math.round(Number(amount) * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0 || amountPaise > activeBalance.amountPaise) {
      setError("Enter an amount up to the outstanding balance.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onConfirm(amountPaise);
      onClose();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Could not record the settlement.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-[#193d2e]">Record settlement</h2>
        <p className="mt-2 text-sm text-[#718074]">{selectedBalance.fromName} pays {selectedBalance.toName}</p>
        <label className="mt-5 block text-sm font-medium text-[#193d2e]">Amount (₹)
          <input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 w-full rounded-xl border border-[#dce2d8] px-3 py-2 outline-none focus:border-[#174c38]" />
        </label>
        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={saving} onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-[#536356] hover:bg-[#f2f4ef]">Cancel</button>
          <button type="button" disabled={saving} onClick={submit} className="rounded-xl bg-[#174c38] px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{saving ? "Saving..." : "Save settlement"}</button>
        </div>
>>>>>>> 0e83e19dc645444f4c0bc0f3e74fa79b846e594d
      </div>
    </div>
  );
}
