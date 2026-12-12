"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Dashboard", path: "" },
  { label: "Add evidence", path: "/evidence/new" },
  { label: "Balances", path: "/balances" },
  { label: "Briefs", path: "/briefs" },
  { label: "Demo", path: "/demo" },
];

export default function HouseholdNav({ householdId }: { householdId: string }) {
  const pathname = usePathname();
  const base = `/households/${householdId}`;

  return (
    <nav
      aria-label="Household"
      className="mb-6 flex gap-1 overflow-x-auto border-b border-[#E8EBE5] pb-3"
    >
      <Link
        href="/households"
        className="shrink-0 rounded-lg px-3 py-2 text-sm text-[#68736a] hover:bg-[#F1F4EF]"
      >
        ← All households
      </Link>
      {tabs.map((tab) => {
        const href = `${base}${tab.path}`;
        const active = pathname === href;
        return (
          <Link
            key={tab.label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-[#E9F2E8] text-[#174c38]"
                : "text-[#496B55] hover:bg-[#F1F4EF]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
