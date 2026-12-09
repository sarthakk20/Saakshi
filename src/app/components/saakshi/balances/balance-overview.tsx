
"use client";

import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";

type BalanceOverviewProps = {
  youAreOwed: number;
  youOwe: number;
  netBalance: number;
};

export default function BalanceOverview({
  youAreOwed,
  youOwe,
  netBalance,
}: BalanceOverviewProps) {
  const formatAmount = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const cards = [
    {
      title: "You are owed",
      amount: youAreOwed,
      icon: ArrowDownLeft,
      description: "Money others owe you",
      primary: true,
    },
    {
      title: "You owe",
      amount: youOwe,
      icon: ArrowUpRight,
      description: "Money you owe others",
      primary: false,
    },
    {
      title: "Net balance",
      amount: Math.abs(netBalance),
      icon: Wallet,
      description:
        netBalance > 0
          ? "You are in a net positive"
          : netBalance < 0
            ? "You are in a net negative"
            : "All balances are settled",
      primary: false,
      net: true,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className={`rounded-2xl border p-6 ${
              card.primary
                ? "border-[#174c38] bg-[#174c38] text-white"
                : "border-[#e6e9e1] bg-white text-[#193d2e]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  card.primary
                    ? "bg-white/10 text-white"
                    : "bg-[#edf3ec] text-[#477457]"
                }`}
              >
                <Icon size={20} />
              </div>

              <span
                className={`text-sm ${
                  card.primary ? "text-white/70" : "text-[#899388]"
                }`}
              >
                {card.title}
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {card.net && netBalance < 0 ? "-" : card.net && netBalance > 0 ? "+" : ""}
              {formatAmount(card.amount)}
            </p>

            <p
              className={`mt-2 text-xs ${
                card.primary ? "text-white/65" : "text-[#899388]"
              }`}
            >
              {card.description}
            </p>
          </div>
        );
      })}
    </section>
  );
}
