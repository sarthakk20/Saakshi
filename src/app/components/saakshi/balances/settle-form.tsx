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
      </div>
    </div>
  );
}
