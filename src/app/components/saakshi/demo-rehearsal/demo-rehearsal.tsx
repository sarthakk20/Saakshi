"use client";

import { useState } from "react";
import { ClipboardCheck, RotateCcw } from "lucide-react";
import DemoStepCard from "./demo-step-card";
import DemoChecklist from "./demo-checklist";

const demoSteps = [
  {
    id: "flat-4b",
    title: "Show Ananya's Flat 4B balances",
    description:
      "Open the household and verify that the pairwise nets are non-zero.",
  },
  {
    id: "swiggy",
    title: "Add a Swiggy expense",
    description:
      "Paste the Swiggy transaction and create a proposal with an equal split.",
  },
  {
    id: "kabir-accept",
    title: "Kabir accepts the proposal",
    description:
      "Accept the proposal as Kabir and verify that the household balances update.",
  },
  {
    id: "amazon-dispute",
    title: "Dispute a personal Amazon expense",
    description:
      "Mark the personal Amazon transaction as shared and dispute the resulting proposal.",
  },
  {
    id: "generate-brief",
    title: "Generate and copy the brief",
    description:
      "Generate the household brief, verify its totals against balances, and copy it.",
  },
  {
    id: "settle",
    title: "Settle Kabir → Ananya",
    description:
      "Record the settlement and verify that the corresponding balance edge clears.",
  },
  {
    id: "activity",
    title: "Show household activity",
    description:
      "Open the activity timeline and review the recorded household events.",
  },
];

const checklistItems = [
  {
    id: "complete-flow",
    label: "Full demo script runs without backend hand-holding.",
  },
  {
    id: "keyboard",
    label: "Forms and interactive controls are keyboard accessible.",
  },
  {
    id: "contrast",
    label: "Text and controls have readable contrast.",
  },
  {
    id: "must-fr",
    label: "Any missing Must FR requirements are identified for Pratyush.",
  },
];

export default function DemoRehearsal() {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [completedChecks, setCompletedChecks] = useState<string[]>([]);

  const toggleItem = (
    id: string,
    current: string[],
    setCurrent: (value: string[]) => void
  ) => {
    setCurrent(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const resetProgress = () => {
    setCompletedSteps([]);
    setCompletedChecks([]);
  };

  const progress = Math.round(
    (completedSteps.length / demoSteps.length) * 100
  );

  return (
    <main className="min-h-screen bg-[#fafaf6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#174c38]">
              <ClipboardCheck size={17} />
              Pack 05
            </div>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#20382d] sm:text-3xl">
              Demo rehearsal
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#738077]">
              Run through the household expense workflow and verify each
              important interaction before the demo.
            </p>
          </div>

          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#e8e8df] bg-white px-3 py-2 text-sm font-medium text-[#536358] hover:bg-[#f3f4ee]"
          >
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </header>

        <section className="mt-7 rounded-2xl bg-[#174c38] p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-white/70">Rehearsal progress</p>
              <p className="mt-1 text-2xl font-semibold">
                {completedSteps.length} of {demoSteps.length} steps
              </p>
            </div>

            <p className="text-2xl font-semibold">{progress}%</p>
          </div>

          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-label="Rehearsal progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-[#20382d]">
              Demo workflow
            </h2>
            <p className="mt-1 text-sm text-[#738077]">
              Follow the steps in order and mark each one after verifying it
              in the app.
            </p>
          </div>

          <div className="space-y-3">
            {demoSteps.map((step, index) => (
              <DemoStepCard
                key={step.id}
                number={index + 1}
                title={step.title}
                description={step.description}
                completed={completedSteps.includes(step.id)}
                onToggle={() =>
                  toggleItem(step.id, completedSteps, setCompletedSteps)
                }
              />
            ))}
          </div>
        </section>

        <div className="mt-8">
          <DemoChecklist
            items={checklistItems}
            completedItems={completedChecks}
            onToggle={(id) =>
              toggleItem(id, completedChecks, setCompletedChecks)
            }
          />
        </div>

        <p className="mt-5 text-xs leading-5 text-[#89938b]">
          This page tracks rehearsal progress only. Mark a step complete after
          verifying the actual workflow in Saakshi.
        </p>
      </div>
    </main>
  );
}