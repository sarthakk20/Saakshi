import Link from "next/link";
import { ArrowRight, FileText, Handshake, Scale, Users } from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Payment evidence",
    text: "Paste a UPI message or add a manual entry. Saakshi turns it into a clean draft you can review.",
  },
  {
    icon: Handshake,
    title: "Shared agreements",
    text: "Every expense becomes a proposal. Members agree or dispute it, so nothing is assumed.",
  },
  {
    icon: Scale,
    title: "Clear balances",
    text: "See who owes whom at a glance, and record settlements when money changes hands.",
  },
];

const steps = [
  { title: "Create a household", text: "Start one and invite the people you share expenses with using a code." },
  { title: "Add evidence", text: "Record a payment. We parse the details and split the cost." },
  { title: "Review together", text: "Everyone reviews the proposal and agrees, or raises a dispute." },
  { title: "Settle up", text: "Balances update automatically and settlements are logged." },
];

export default function LandingSections() {
  return (
    <>
      <section id="features" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#548267]">
            Features
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-[#193d2e] sm:text-4xl">
            Everything a shared household needs
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-[#e9e9df] bg-[#fafaf6] p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e9f2e8] text-[#36734e]">
                  <Icon size={22} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#193d2e]">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#748075]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-[#fafaf6] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#548267]">
            How it works
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-[#193d2e] sm:text-4xl">
            From payment to agreement in four steps
          </h2>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-[#e9e9df] bg-white p-7">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#174c38] text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#193d2e]">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#748075]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#548267]">
              About
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#193d2e] sm:text-4xl">
              Saakshi means &ldquo;witness&rdquo;
            </h2>
            <p className="mt-4 text-base leading-8 text-[#748075]">
              Money between people works best when records are transparent and
              everyone agrees. Saakshi keeps an honest, shared record of
              household expenses so conversations stay about life, not about
              who paid for what.
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-3 rounded-full bg-[#174c38] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#103b2b]"
          >
            <Users size={17} />
            Create your household
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#e9e9df] bg-[#fafaf6] py-8 text-center text-sm text-[#839084]">
        © {new Date().getFullYear()} Saakshi. Shared expenses. Clear agreements.
      </footer>
    </>
  );
}
