
"use client";

import { useState } from "react";
import {
  CalendarDays,
  Copy,
  Check,
  FileText,
  Sparkles,
  Loader2,
} from "lucide-react";

type BriefGeneratorProps = {
  householdId: string;
};

type BriefAggregate = {
  totalPaise: number;
  expenseCount: number;
  categories: {
    category: string;
    amountPaise: number;
    count: number;
  }[];
};

type GeneratedBrief = {
  brief: {
    id: string;
    aggregate: BriefAggregate;
  };
  markdown: string;
  html: string;
};

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}

export default function BriefGenerator({
  householdId,
}: BriefGeneratorProps) {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return getLocalDate(date);
  });

  const [endDate, setEndDate] = useState(() =>
    getLocalDate(new Date())
  );

  const [result, setResult] = useState<GeneratedBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!householdId || !startDate || !endDate) {
      setError("Please select a valid household and date range.");
      return;
    }

    if (startDate >= endDate) {
      setError("End date must be after the start date.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const response = await fetch("/api/briefs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          householdId,
          rangeStart: startDate,
          rangeEnd: endDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(
          data.error?.message || "Unable to generate household brief."
        );
      }

      setResult(data.data as GeneratedBrief);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.markdown) return;

    try {
      await navigator.clipboard.writeText(result.markdown);
      setCopied(true);
    } catch {
      setError("Unable to copy Markdown. Please try again.");
      setCopied(false);
    }
  };

  const aggregate = result?.brief.aggregate;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#e6e9e1] bg-white p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf3ec] text-[#174c38]">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-[#193d2e]">
              Generate household brief
            </h2>
            <p className="mt-1 text-xs text-[#899388]">
              Choose the period you want to summarize.
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="start-date"
              className="mb-2 block text-sm font-medium text-[#405747]"
            >
              From
            </label>

            <input
              id="start-date"
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 text-sm text-[#294b3c] outline-none focus:border-[#548267]"
            />
          </div>

          <div>
            <label
              htmlFor="end-date"
              className="mb-2 block text-sm font-medium text-[#405747]"
            >
              To
            </label>

            <input
              id="end-date"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#e1e6dd] bg-white px-4 text-sm text-[#294b3c] outline-none focus:border-[#548267]"
            />
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !startDate || !endDate || startDate >= endDate}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#174c38] px-6 text-sm font-semibold text-white transition hover:bg-[#103b2b] disabled:opacity-50 sm:w-auto"
        >
          {loading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Sparkles size={17} />
          )}

          {loading ? "Generating..." : "Generate brief"}
        </button>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      {result && aggregate && (
        <section className="overflow-hidden rounded-2xl border border-[#e6e9e1] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#edf0e9] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-[#477457]" size={21} />

              <div>
                <h2 className="font-semibold text-[#193d2e]">
                  Household brief
                </h2>

                <p className="text-xs text-[#899388]">
                  Generated from your household records
                </p>
              </div>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 rounded-full border border-[#dce6d9] px-4 py-2.5 text-sm font-semibold text-[#174c38] transition hover:bg-[#edf3ec]"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy Markdown"}
            </button>
          </div>

          <div className="p-5 sm:p-7">
            <div className="rounded-xl bg-[#f7f8f3] p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#82977b]">
                Household financial summary
              </p>

              <h3 className="mt-2 text-2xl font-semibold text-[#193d2e]">
                Weekly household brief
              </h3>

              <p className="mt-2 text-sm text-[#899388]">
                {startDate} – {endDate}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#899388]">
                    Total agreed spending
                  </p>

                  <p className="mt-2 text-xl font-semibold text-[#193d2e]">
                    {formatRupees(aggregate.totalPaise)}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#899388]">
                    Number of expenses
                  </p>

                  <p className="mt-2 text-xl font-semibold text-[#193d2e]">
                    {aggregate.expenseCount}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <h4 className="font-semibold text-[#365443]">
                  Category totals
                </h4>

                {aggregate.categories.length === 0 ? (
                  <p className="mt-3 text-sm text-[#899388]">
                    No agreed spending recorded during this period.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {aggregate.categories.map((item) => (
                      <div
                        key={item.category}
                        className="flex justify-between gap-3 border-b border-[#e9ece5] pb-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#405747]">
                            {item.category}
                          </p>
                          <p className="mt-1 text-xs text-[#899388]">
                            {item.count} {item.count === 1 ? "expense" : "expenses"}
                          </p>
                        </div>

                        <span className="font-semibold text-[#193d2e]">
                          {formatRupees(item.amountPaise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-7">
                <h4 className="font-semibold text-[#365443]">
                  Markdown preview
                </h4>

                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-[#e6e9e1] bg-white p-4 text-xs leading-6 text-[#405747]">
                  {result.markdown}
                </pre>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
