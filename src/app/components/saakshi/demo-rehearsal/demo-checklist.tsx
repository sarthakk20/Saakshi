"use client";

import { CheckCircle2, Circle } from "lucide-react";

type ChecklistItem = {
  id: string;
  label: string;
};

type DemoChecklistProps = {
  items: ChecklistItem[];
  completedItems: string[];
  onToggle: (id: string) => void;
};

export default function DemoChecklist({
  items,
  completedItems,
  onToggle,
}: DemoChecklistProps) {
  return (
    <section className="rounded-2xl border border-[#e8e8df] bg-white p-5">
      <div>
        <h2 className="text-base font-semibold text-[#20382d]">
          Final demo checklist
        </h2>
        <p className="mt-1 text-sm text-[#738077]">
          Verify these requirements before sharing the demo.
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {items.map((item) => {
          const completed = completedItems.includes(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item.id)}
              aria-pressed={completed}
              className="flex w-full items-start gap-3 text-left"
            >
              {completed ? (
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
              ) : (
                <Circle
                  size={20}
                  className="mt-0.5 shrink-0 text-[#a4ada5]"
                />
              )}

              <span
                className={`text-sm leading-6 ${
                  completed
                    ? "text-[#738077] line-through"
                    : "text-[#34483b]"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}