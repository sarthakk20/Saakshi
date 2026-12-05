
import {
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  CheckCircle2,
  Wallet,
} from "lucide-react";

const transactions = [
  {
    title: "Monthly groceries",
    subtitle: "Paid by Sandhya",
    amount: "₹2,450",
    status: "Agreed",
  },
  {
    title: "Electricity bill",
    subtitle: "Paid by You",
    amount: "₹1,280",
    status: "Pending",
  },
  {
    title: "Internet bill",
    subtitle: "Paid by Rahul",
    amount: "₹899",
    status: "Agreed",
  },
];

export default function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      {/* Decorative background */}
      <div className="absolute -inset-5 rounded-[2rem] bg-[#dfe9dc]/60 blur-2xl" />

      <div className="relative rounded-[24px] border border-[#e8e9df] bg-white p-5 shadow-[0_25px_80px_rgba(25,65,45,0.10)] sm:p-7">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#89948a]">
              YOUR HOUSEHOLD
            </p>
            <h3 className="mt-1 text-xl font-semibold text-[#183c2e]">
              BALANCE CARD
            </h3>
          </div>

          <div className="flex -space-x-2">
            {["S", "R", "A"].map((initial, index) => (
              <div
                key={initial}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white ${
                  index === 0
                    ? "bg-[#174c38]"
                    : index === 1
                      ? "bg-[#a58b67]"
                      : "bg-[#87977b]"
                }`}
              >
                {initial}
              </div>
            ))}
          </div>
        </div>

        {/* Balance card */}
        <div className="mt-7 rounded-2xl bg-[#174c38] p-5 text-white sm:p-6">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Wallet size={16} />
            Household overview
          </div>

          <p className="mt-5 text-sm text-white/70">
            Your net balance
          </p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight">
            +₹1,250.00
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <div className="flex items-center gap-2 text-xs text-white/70">
                <ArrowDownLeft size={14} />
                You are owed
              </div>
              <p className="mt-2 font-semibold">₹2,500</p>
            </div>

            <div className="rounded-xl bg-white/10 p-3">
              <div className="flex items-center gap-2 text-xs text-white/70">
                <ArrowUpRight size={14} />
                You owe
              </div>
              <p className="mt-2 font-semibold">₹1,250</p>
            </div>
          </div>
        </div>

        {/* Recent transactions */}
        <div className="mt-7">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-[#183c2e]">
              Recent activity
            </h4>
            <span className="text-xs font-medium text-[#819080]">
              View all
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {transactions.map((transaction) => (
              <div
                key={transaction.title}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ec] text-[#174c38]">
                    <CheckCircle2 size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#33483a]">
                      {transaction.title}
                    </p>
                    <p className="mt-1 text-xs text-[#929b91]">
                      {transaction.subtitle}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-[#33483a]">
                    {transaction.amount}
                  </p>
                  <p
                    className={`mt-1 text-[11px] ${
                      transaction.status === "Agreed"
                        ? "text-[#548267]"
                        : "text-[#b18b49]"
                    }`}
                  >
                    {transaction.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add evidence button */}
        <div className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#cbd8c9] bg-[#f7faf5] py-3 text-sm font-semibold text-[#174c38]">
          <Plus size={17} />
          Add new evidence
        </div>
      </div>
    </div>
  );
}
