
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BriefGenerator from "@/app/components/saakshi/briefs/brief-generator";

export default function BriefsPage() {
  return (
    <main className="min-h-screen bg-[#fafaf6] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/households"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#718074] hover:text-[#174c38]"
        >
          <ArrowLeft size={17} />
          Back to households
        </Link>

        <div className="mt-8 mb-8">
          {/* <p className="text-sm font-medium text-[#82977b]">
                 
          </p> */}

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#193d2e]">
            Household briefs
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#899388]">
            Create a simple, shareable summary of household expenses,
            balances, and activity.
          </p>
        </div>

        <BriefGenerator />
      </div>
    </main>
  );
}
