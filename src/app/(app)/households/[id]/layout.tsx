import type { ReactNode } from "react";
import HouseholdNav from "@/app/components/saakshi/app/household-nav";

export default async function HouseholdLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <HouseholdNav householdId={id} />
      {children}
    </div>
  );
}
