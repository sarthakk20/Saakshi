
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
        <BriefGenerator householdId={id} />
      </div>
    </main>
  );
}
