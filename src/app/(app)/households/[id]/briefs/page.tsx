
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BriefGenerator from "@/app/components/saakshi/briefs/brief-generator";

export default async function BriefsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-[#fafaf6] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/households/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#54715d] hover:text-[#174c38]"
        >
          <ArrowLeft size={16} />
          Back to households
        </Link>

        <BriefGenerator householdId={id} />
      </div>
    </main>
  );
}
