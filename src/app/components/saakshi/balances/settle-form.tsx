"use client";

import { useEffect, useState } from "react";
import type { PairwiseBalance } from "./pairwise-balances";

type SettleFormProps = {
  balance: PairwiseBalance | null;
  onClose: () => void;
  onConfirm: (amountPaise: number) => Promise<void>;
};

function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

export default function SettleForm({
  balance,
  onClose,
  onConfirm,
}: SettleFormProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Reset the form when the selected balance changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAmount(balance ? (balance.amountPaise / 100).toFixed(2) : "");
    setError("");
  }, [balance]);

  if (!balance) return null;

  const activeBalance = balance;

  async function submit() {
    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
      setError("Enter a valid amount with up to two decimal places.");
      return;
    }

    const amountPaise = Math.round(Number(amount) * 100);

    if (
      !Number.isSafeInteger(amountPaise) ||
      amountPaise <= 0 ||
      amountPaise > activeBalance.amountPaise
    ) {
      setError("Enter an amount up to the outstanding balance.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onConfirm(amountPaise);
      onClose();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not record the settlement."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-[#193d2e]">
          Record settlement
        </h2>

        <p className="mt-2 text-sm text-[#718074]">
          {activeBalance.fromName} pays {activeBalance.toName}
        </p>

        <div className="mt-5 rounded-xl bg-[#edf3ec] p-4">
          <p className="text-xs text-[#718074]">Outstanding balance</p>
          <p className="mt-1 text-2xl font-semibold text-[#174c38]">
            {formatRupees(activeBalance.amountPaise)}
          </p>
        </div>

        <label className="mt-5 block text-sm font-medium text-[#193d2e]">
          Amount (₹)
          <input
            type="number"
            min="0.01"
            max={(activeBalance.amountPaise / 100).toFixed(2)}
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#dce2d8] px-3 py-2 outline-none focus:border-[#174c38]"
          />
        </label>

        {error && (
          <p className="mt-2 text-sm text-red-700">{error}</p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-[#536356] hover:bg-[#f2f4ef] disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving || !amount}
            onClick={submit}
            className="rounded-xl bg-[#174c38] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save settlement"}
          </button>
        </div>
      </div>
    </div>
  );
}