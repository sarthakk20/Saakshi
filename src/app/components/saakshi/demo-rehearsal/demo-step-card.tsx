"use client";

import { Check, Circle, ChevronRight } from "lucide-react";

type DemoStepCardProps = {
  number: number;
  title: string;
  description: string;
  completed: boolean;
  onToggle: () => void;
};

export default function DemoStepCard({
  number,
  title,
  description,
  completed,
  onToggle,
}: DemoStepCardProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={completed}
      className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${
        completed
          ? "border-emerald-200 bg-emerald-50/70"
          : "border-[#e8e8df] bg-white hover:border-[#174c38]/30"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          completed
            ? "bg-[#174c38] text-white"
            : "bg-[#f1f2eb] text-[#536358]"
        }`}
      >
        {completed ? (
          <Check size={18} />
        ) : (
          <span className="text-sm font-semibold">{number}</span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#20382d]">
          {title}
        </span>

        <span className="mt-1 block text-sm leading-6 text-[#738077]">
          {description}
        </span>

        <span
          className={`mt-3 inline-flex items-center gap-1 text-xs font-medium ${
            completed ? "text-emerald-700" : "text-[#174c38]"
          }`}
        >
          {completed ? "Rehearsed" : "Mark as rehearsed"}
          {!completed && <ChevronRight size={14} />}
        </span>
      </span>

      <span className="sr-only">
        {completed ? "Completed" : "Not completed"}
      </span>
    </button>
  );
}