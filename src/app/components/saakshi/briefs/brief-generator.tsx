
"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Copy, Check, FileText, Sparkles } from "lucide-react";

type BriefData = {
  household: string;
  startDate: string;
  endDate: string;
  totalExpenses: number;
  members: number;
  transactions: number;
  balances: {
    from: string;
    to: string;
    amount: number;
  }[];
};

const demoBrief: BriefData = {
  household: "XYZ Family",
  startDate: "",
  endDate: "",
  totalExpenses: 4620,
  members: 3,
  transactions: 8,
  balances: [
    { from: "Rahul", to: "You", amount: 1200 },
    { from: "You", to: "Sarthak", amount: 850 },
  ],
};

export default function BriefGenerator() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return date.toISOString().slice(0, 10);
  });

  const [endDate, setEndDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );

  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const brief = useMemo(
    () => ({
      ...demoBrief,
      startDate,
      endDate,
    }),
    [startDate, endDate]
  );

  const markdown = useMemo(() => {
    return [
      `# ${brief.household} — Household Brief`,
      "",
      `**Period:** ${brief.startDate} to ${brief.endDate}`,
      "",
      "## Overview",
      `- Members: ${brief.members}`,
      `- Recorded transactions: ${brief.transactions}`,
      `- Total expenses: ₹${brief.totalExpenses.toLocaleString("en-IN")}`,
      "",
      "## Outstanding balances",
      ...brief.balances.map(
        (item) =>
          `- ${item.from} owes ${item.to}: ₹${item.amount.toLocaleString("en-IN")}`
      ),
      "",
      "Generated with Saakshi.",
    ].join("\n");
  }, [brief]);

  const handleGenerate = () => {
    if (!startDate || !endDate || startDate > endDate) return;
    setGenerated(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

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
          disabled={!startDate || !endDate || startDate > endDate}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#174c38] px-6 text-sm font-semibold text-white transition hover:bg-[#103b2b] disabled:opacity-50 sm:w-auto"
        >
          <Sparkles size={17} />
          Generate brief
        </button>
      </section>

      {generated && (
        <section className="overflow-hidden rounded-2xl border border-[#e6e9e1] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#edf0e9] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-[#477457]" size={21} />
              <div>
                <h2 className="font-semibold text-[#193d2e]">
                  Household brief
                </h2>
                <p className="text-xs text-[#899388]">
                  Markdown format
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
                {brief.household}
              </p>

              <h3 className="mt-2 text-2xl font-semibold text-[#193d2e]">
                Weekly household brief
              </h3>

              <p className="mt-2 text-sm text-[#899388]">
                {brief.startDate} — {brief.endDate}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#899388]">Expenses</p>
                  <p className="mt-2 text-lg font-semibold text-[#193d2e]">
                    ₹{brief.totalExpenses.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#899388]">Transactions</p>
                  <p className="mt-2 text-lg font-semibold text-[#193d2e]">
                    {brief.transactions}
                  </p>
                </div>

                <div className="col-span-2 rounded-xl bg-white p-4 sm:col-span-1">
                  <p className="text-xs text-[#899388]">Members</p>
                  <p className="mt-2 text-lg font-semibold text-[#193d2e]">
                    {brief.members}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <h4 className="font-semibold text-[#365443]">
                  Outstanding balances
                </h4>

                <div className="mt-3 space-y-3">
                  {brief.balances.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between gap-3 border-b border-[#e9ece5] pb-3 text-sm"
                    >
                      <span className="text-[#718074]">
                        {item.from} owes {item.to}
                      </span>
                      <span className="font-semibold text-[#193d2e]">
                        ₹{item.amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
