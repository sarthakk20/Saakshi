
"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import DashboardPreview from "./dashboardPreview";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-[#fafaf6]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-12 lg:py-28">
        {/* Left content */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#dce6d9] bg-[#f0f5ed] px-4 py-2 text-xs font-semibold text-[#477457]">
            <Sparkles size={14} />
            A clearer way to manage shared expenses
          </div>

          <h1 className="mt-7 text-5xl leading-[1.12] font-semibold tracking-tight text-[#193d2e] sm:text-6xl lg:text-[68px]">
            Shared expenses.
            <br />
            <span className="text-[#82977b]">Clear agreements.</span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#748075] sm:text-lg">
            Keep household expenses transparent. Add payment evidence,
            review shared contributions, and make sure everyone is on
            the same page.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#174c38] px-7 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#103b2b]"
            >
              Create your household
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/#how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-[#dce2d9] px-7 py-4 text-sm font-semibold text-[#365443] transition hover:bg-[#f0f4ed]"
            >
              See how it works
            </Link>
          </div>

          <div className="mt-9 flex items-center gap-2 text-sm text-[#839084]">
            <ShieldCheck size={17} className="text-[#548267]" />
            Transparent records. Shared understanding.
          </div>
        </motion.div>

        {/* Right dashboard preview */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <DashboardPreview />
        </motion.div>
      </div>
    </section>
  );
}
