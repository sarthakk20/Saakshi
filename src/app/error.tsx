"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#fafaf6] px-5 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-[#193d2e]">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-[#748075]">
        An unexpected error occurred. Please try again.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-[#174c38] px-7 py-3 text-sm font-semibold text-white hover:bg-[#103b2b]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[#dce2d9] px-7 py-3 text-sm font-semibold text-[#365443] hover:bg-[#f0f4ed]"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
