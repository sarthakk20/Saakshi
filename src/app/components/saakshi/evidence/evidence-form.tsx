"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ParsedDraft from "./parsed-draft";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardPaste,
  Keyboard,
  Loader2,
} from "lucide-react";

import EvidenceSteps from "./evidence-steps";
import {
  pack02Api,
  type EvidenceDraft,
  type HouseholdMember,
} from "@/lib/services/pack02";

interface Props {
  householdId: string;
  members: HouseholdMember[];
}

type Source = "UPI" | "MANUAL";

export default function EvidenceForm({
  householdId,
  members,
}: Props) {
  const router = useRouter();

  const [source, setSource] = useState<Source>("UPI");
  const [step, setStep] = useState(1);
  const [rawText, setRawText] = useState("");

  const [draft, setDraft] = useState<EvidenceDraft>({
    amount: null,
    currency: "INR",
    occurredAt: new Date().toISOString().slice(0, 10),
    payerName: "",
    description: "",
    reference: "",
    confidence: 0,
  });

  const [payerId, setPayerId] = useState("");
  const [involvedIds, setInvolvedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateDraft<K extends keyof EvidenceDraft>(
    key: K,
    value: EvidenceDraft[K]
  ) {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function toggleMember(id: string) {
    setInvolvedIds((previous) =>
      previous.includes(id)
        ? previous.filter((memberId) => memberId !== id)
        : [...previous, id]
    );
  }

  async function handleParse() {
    if (!rawText.trim()) {
      setError("Please paste your UPI payment message.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await pack02Api.parseEvidence(rawText);

      setDraft(result.draft);

      const matchingMember = members.find(
        (member) =>
          member.name.toLowerCase() ===
          result.draft.payerName.toLowerCase()
      );

      setPayerId(matchingMember?.id ?? "");
      setInvolvedIds(
        matchingMember ? [matchingMember.id] : []
      );

      setStep(2);
    } catch {
      setSource("MANUAL");

      setDraft((previous) => ({
        ...previous,
        description: previous.description || rawText,
        confidence: 0,
      }));

      setStep(2);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (
      draft.amount === null ||
      !Number.isFinite(draft.amount) ||
      draft.amount <= 0 ||
      !draft.occurredAt ||
      !payerId ||
      involvedIds.length === 0
    ) {
      setError("Complete all required fields with a valid amount.");
      return;
    }

    if (
      source === "MANUAL" &&
      !/^\d+(\.\d{1,2})?$/.test(String(draft.amount))
    ) {
      setError("Enter a valid amount with up to two decimal places.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const evidence = await pack02Api.createEvidence({
        source,
        rawText,
        amount: draft.amount,
        currency: draft.currency,
        occurredAt: draft.occurredAt,
        payerId,
        involvedMemberIds: involvedIds,
        description: draft.description,
        reference: draft.reference,
      });

      try {
        await pack02Api.createProposal(evidence.id);
      } catch {
        throw new Error(
          "Evidence was saved, but proposal creation failed. Please contact your household administrator before retrying to avoid duplicate evidence."
        );
      }

      setStep(3);
      router.push(`/households/${householdId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit evidence."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldClass = (highlight = false) =>
    `w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-emerald-800/20 ${
      highlight
        ? "border-amber-500 bg-amber-50/40"
        : "border-border focus:border-emerald-800"
    }`;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => router.push(`/households/${householdId}`)}
        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to household
      </button>

      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Add evidence
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add a payment record to create a household proposal.
        </p>
      </header>

      <EvidenceSteps current={step} />

      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
            <button
              type="button"
              onClick={() => setSource("UPI")}
              className={`flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium ${
                source === "UPI"
                  ? "bg-emerald-900 text-white"
                  : "text-muted-foreground"
              }`}
            >
              <ClipboardPaste size={16} />
              Paste UPI
            </button>

            <button
              type="button"
              onClick={() => setSource("MANUAL")}
              className={`flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium ${
                source === "MANUAL"
                  ? "bg-emerald-900 text-white"
                  : "text-muted-foreground"
              }`}
            >
              <Keyboard size={16} />
              Manual
            </button>
          </div>

          {source === "UPI" ? (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  UPI payment message
                </label>

                <textarea
                  rows={6}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste your UPI transaction message here..."
                  className={fieldClass() + " resize-none"}
                />

                <p className="mt-2 text-xs text-muted-foreground">
                  Paste the transaction confirmation you received after payment.
                </p>
              </div>

              <button
                type="button"
                onClick={handleParse}
                disabled={loading || !rawText.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-3 font-medium text-white disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    Parse payment
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="850"
                  className={fieldClass()}
                  value={
                    draft.amount !== null
                      ? String(draft.amount)
                      : ""
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    updateDraft(
                      "amount",
                      value === "" ? null : Number(value)
                    );
                  }}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Payment date
                </label>
                <input
                  type="date"
                  value={draft.occurredAt}
                  className={fieldClass()}
                  onChange={(e) =>
                    updateDraft("occurredAt", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <input
                  value={draft.description}
                  onChange={(e) =>
                    updateDraft("description", e.target.value)
                  }
                  placeholder="e.g. Dinner expenses"
                  className={fieldClass()}
                />
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={
                  draft.amount === null ||
                  !Number.isFinite(draft.amount) ||
                  draft.amount <= 0
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-3 font-medium text-white disabled:opacity-50"
              >
                Continue <ArrowRight size={17} />
              </button>
            </>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 space-y-5">
          {source === "UPI" && <ParsedDraft draft={draft} />}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Who paid?
            </label>
            <div className="space-y-2">
              {members.map((member) => (
                <label
                  key={member.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3"
                >
                  <input
                    type="radio"
                    name="payer"
                    value={member.id}
                    checked={payerId === member.id}
                    onChange={() => setPayerId(member.id)}
                  />
                  <span className="text-sm">{member.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Who was involved?
            </label>
            <div className="space-y-2">
              {members.map((member) => (
                <label
                  key={member.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3"
                >
                  <input
                    type="checkbox"
                    checked={involvedIds.includes(member.id)}
                    onChange={() => toggleMember(member.id)}
                  />
                  <span className="text-sm">{member.name}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-3 font-medium text-white disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <>
                Submit evidence
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <Check className="text-emerald-800" size={28} />
          </div>

          <h2 className="text-xl font-semibold">
            Proposal created
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your evidence has been submitted for household review.
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}