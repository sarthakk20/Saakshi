
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";

type Member = {
  id: string;
  name: string;
};

type HouseholdApiMember = {
  userId: string;
  user: {
    name: string | null;
    email: string;
  } | null;
};

type HouseholdApiItem = {
  id: string;
  members: HouseholdApiMember[];
};

type HouseholdsApiResponse = {
  ok: boolean;
  data: HouseholdApiItem[];
  error?: {
    message?: string;
  };
};

export default function AddEvidencePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [tab, setTab] = useState<"paste" | "manual">("paste");
  const [step, setStep] = useState<"input" | "confirm">("input");

  const [rawText, setRawText] = useState("");
  const [evidenceId, setEvidenceId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [payerId, setPayerId] = useState("");
  const [involved, setInvolved] = useState<string[]>([]);

  const [confidence, setConfidence] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Load active household members
  useEffect(() => {
    async function loadMembers() {
      try {
        const [res, meRes] = await Promise.all([
          fetch("/api/households"),
          fetch("/api/me"),
        ]);
        const me = await meRes.json();
        const result =
          (await res.json()) as HouseholdsApiResponse;

        if (!res.ok || !result.ok) {
          throw new Error("Could not load household members.");
        }

        const household = result.data.find(
          (item) => item.id === id
        );

        if (!household) {
          throw new Error("Household not found.");
        }

        const householdMembers: Member[] = household.members.map(
          (membership) => ({
            id: membership.userId,
            name:
              membership.user?.name ||
              membership.user?.email ||
              "Member",
          })
        );

        setMembers(householdMembers);

        if (householdMembers.length > 0) {
          // Default to the person adding the expense.
          const self = householdMembers.find(
            (member) => member.id === me.data?.userId
          );
          setPayerId((self ?? householdMembers[0]).id);
          setInvolved(householdMembers.map((member) => member.id));
        }
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Could not load members."
        );
      }
    }

    if (id) loadMembers();
  }, [id]);

  function isLow(field: string) {
    return confidence[field] !== undefined && confidence[field] < 0.5;
  }

  // Parse pasted UPI payment and save initial evidence
  async function handleParse() {
    if (!rawText.trim()) {
      setMessage("Please paste a payment message first.");
      return;
    }

    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/evidence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          householdId: id,
          source: "UPI_TEXT",
          rawPayload: rawText.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        throw new Error(
          result.error?.message || "Could not read payment."
        );
      }

      const { evidence, spendDraft } = result.data;

      setEvidenceId(evidence.id);

      setAmount(
        spendDraft.amountPaise === null
          ? ""
          : String(spendDraft.amountPaise / 100)
      );

      setDescription(
        spendDraft.merchant || spendDraft.category || ""
      );

      setConfidence({
        amount: spendDraft.confidence,
        description: spendDraft.confidence,
      });

      setMessage("");
      setStep("confirm");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not read payment."
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Open manual entry form
  function handleManualEntry() {
    setEvidenceId("");
    setAmount("");
    setDescription("");
    setConfidence({});
    setMessage("");
    setStep("confirm");
  }

  // Select or deselect household members
  function toggleMember(memberId: string) {
    setInvolved((previous) =>
      previous.includes(memberId)
        ? previous.filter((member) => member !== memberId)
        : [...previous, memberId]
    );
  }

  // Save the evidence, then propose the split
  async function handlePropose() {
    const amountValue = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(amountValue) ||
      amountValue <= 0
    ) {
      setMessage("Please enter a valid amount.");
      return;
    }

    if (!description.trim()) {
      setMessage("Please enter a description.");
      return;
    }

    const amountPaise = Math.round(amountValue * 100);

    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      setMessage("Please enter a valid amount.");
      return;
    }

    if (description.trim().length > 120) {
      setMessage("Description must be 120 characters or less.");
      return;
    }

    if (!payerId) {
      setMessage("Please choose who paid.");
      return;
    }

    if (involved.length === 0) {
      setMessage("Please choose at least one person who is involved.");
      return;
    }

    setMessage("");
    setIsLoading(true);

    try {
      const isManual = !evidenceId;

      const res = await fetch("/api/evidence", {
        method: isManual ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isManual
            ? {
                householdId: id,
                source: "MANUAL",
                amountPaise,
                merchant: description.trim(),
              }
            : {
                evidenceId,
                amountPaise,
                merchant: description.trim(),
              }
        ),
      });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        throw new Error(
          result.error?.message || "Could not save evidence."
        );
      }

      // Remember the saved evidence so a retry updates it instead of duplicating it.
      const savedEvidenceId = isManual ? result.data.evidence.id : evidenceId;
      setEvidenceId(savedEvidenceId);

      const proposalRes = await fetch("/api/proposals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          householdId: id,
          evidenceId: savedEvidenceId,
          payerId,
          involvedUserIds: involved,
        }),
      });

      const proposalResult = await proposalRes.json();

      if (!proposalRes.ok || !proposalResult.ok) {
        throw new Error(
          proposalResult.error?.message || "Could not create the proposal."
        );
      }

      router.push(`/households/${id}`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save evidence."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const box =
    "w-full rounded-xl border border-gray-200 bg-white p-3 text-base text-gray-800 shadow-sm outline-none focus:border-[#548267] focus:ring-2 focus:ring-[#548267]/20";

  const lowBox =
    "w-full rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-base text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-amber-200";

  const label = "mb-1 block text-sm font-medium text-gray-600";

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-md px-4 pb-24 pt-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 md:text-lg">
              New entry
            </p>

            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Add Evidence
            </h1>
          </div>

          <Link
            href={`/households/${id}`}
            aria-label="Close and return to dashboard"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-600 shadow-sm hover:bg-red-500 hover:text-white"
          >
            <X size={20} />
          </Link>
        </div>

        {/* Message */}
        {message && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {message}
          </div>
        )}

        {/* STEP 1: Input */}
        {step === "input" && (
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            {/* Tabs */}
            <div className="mb-4 flex rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setTab("paste")}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                  tab === "paste"
                    ? "bg-white text-[#174c38] shadow"
                    : "text-gray-500"
                }`}
              >
                Paste UPI
              </button>

              <button
                type="button"
                onClick={() => setTab("manual")}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                  tab === "manual"
                    ? "bg-white text-[#174c38] shadow"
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
                  className={`${box} min-h-[120px] max-h-[240px] resize-y`}
                  placeholder="Paste your UPI message here..."
                  value={rawText}
                  maxLength={500}
                  onChange={(e) => setRawText(e.target.value)}
                />

                <button
                  type="button"
                  onClick={handleParse}
                  disabled={!rawText.trim() || isLoading}
                  className="mt-4 w-full rounded-2xl bg-[#174c38] py-3.5 font-semibold text-white shadow-lg shadow-black/5 transition active:scale-95 disabled:opacity-50"
                >
                  {isLoading ? "Reading payment..." : "Read payment"}
                </button>
              </div>
            ) : (
              <div className="py-4 text-center">
                <p className="mb-4 text-sm text-gray-500">
                  Fill in the payment details yourself.
                </p>

                <button
                  type="button"
                  onClick={handleManualEntry}
                  className="w-full rounded-2xl bg-[#174c38] py-3.5 font-semibold text-white shadow-lg shadow-black/5 transition active:scale-95"
                >
                  Enter details manually
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Confirm */}
        {step === "confirm" && (
          <div className="space-y-5">
            <div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <label className={label}>Amount (₹)</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={isLow("amount") ? lowBox : box}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                />

                {isLow("amount") && (
                  <p className="mt-1 text-xs text-amber-600">
                    Please double-check this.
                  </p>
                )}
              </div>

              <div>
                <label className={label}>Description</label>

                <input
                  className={isLow("description") ? lowBox : box}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What was it for?"
                  maxLength={120}
                />

                {isLow("description") && (
                  <p className="mt-1 text-xs text-amber-600">
                    Please double-check this.
                  </p>
                )}
              </div>

              <div>
                <label className={label}>Who paid?</label>

                <select
                  className={box}
                  value={payerId}
                  onChange={(e) => setPayerId(e.target.value)}
                >
                  <option value="">Select payer</option>

                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Involved people */}
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <label className={label}>Who is involved?</label>

              <div className="mt-2 grid grid-cols-2 gap-2">
                {members.map((member) => {
                  const selected = involved.includes(member.id);

                  return (
                    <button
                      type="button"
                      key={member.id}
                      onClick={() => toggleMember(member.id)}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-medium transition active:scale-95 ${
                        selected
                          ? "border-[#548267] bg-[#E9F2E8] text-[#174c38]"
                          : "border-gray-200 bg-white text-gray-600"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                          selected
                            ? "bg-[#174c38] text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {selected ? "✓" : member.name[0]?.toUpperCase()}
                      </span>

                      <span className="truncate">
                        {member.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Create proposal */}
            <button
              type="button"
              onClick={handlePropose}
              disabled={isLoading}
              className="w-full rounded-2xl bg-[#174c38] py-4 font-semibold text-white shadow-lg shadow-black/5 transition active:scale-95 disabled:opacity-50"
            >
              {isLoading ? "Creating proposal..." : "Create proposal"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMessage("");
                setStep("input");
              }}
              disabled={isLoading}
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
