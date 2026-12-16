"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { House, Plus, Users, ArrowRight, X, UserPlus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";

type Household = {
  id: string;
  name: string;
  inviteCode: string;
  members: {
    id: string;
    userId: string;
    role: string;
    user: {
      name: string | null;
      email: string;
    };
  }[];
};

export default function HouseholdsPage() {
  const router = useRouter();

  const [activeDialog, setActiveDialog] = useState<"create" | "join" | null>(
    null,
  );
  const [householdName, setHouseholdName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiMessage, setApiMessage] = useState("");
  const [households, setHouseholds] = useState<Household[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);

  const fetchHouseholds = useCallback(async () => {
    try {
      const response = await fetch("/api/households");
      const result = await response.json();

      if (response.status === 401) {
        router.push("/login?next=/households");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load households.");
      }

      setHouseholds(result.data);
    } catch (error) {
      console.error("Error fetching households:", error);
      setApiMessage(
        "Could not load your households. Please refresh and try again.",
      );
    } finally {
      setIsLoadingList(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchHouseholds();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchHouseholds]);

  async function handleCreateHousehold() {
    setIsSubmitting(true);
    setApiMessage("");

    try {
      const response = await fetch("/api/households", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: householdName.trim() }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Failed to create household.");
      }

      setApiMessage(
        `Household created! Invite code: ${result.data.inviteCode}`,
      );
      setHouseholdName("");
      setActiveDialog(null);
      await fetchHouseholds();
    } catch (error) {
      setApiMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleJoinHousehold() {
    setIsSubmitting(true);
    setApiMessage("");

    try {
      const response = await fetch("/api/households/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode: inviteCode.trim().toUpperCase() }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Failed to join household.");
      }

      setApiMessage("Successfully joined the household!");
      setInviteCode("");
      setActiveDialog(null);
      await fetchHouseholds();
    } catch (error) {
      setApiMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight">Households</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your household and stay connected.
          </p>
        </div>

        {/* Household List / Empty State */}
        {isLoadingList ? (
          <div
            role="status"
            className="flex min-h-105 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground"
          >
            Loading your households...
          </div>
        ) : households.length === 0 ? (
          <div className="flex min-h-105 flex-col items-center justify-center rounded-2xl border bg-card px-6 py-12 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <House className="h-10 w-10 text-primary" />
            </div>

            <h2 className="text-xl font-semibold">No household yet</h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Create your own household or join an existing one using an
              invitation code to get started.
            </p>

            <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
              <Button
                variant="primary"
                onClick={() => setActiveDialog("create")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl"
              >
                <Plus size={18} />
                Create household
              </Button>

              <Button
                variant="secondary"
                onClick={() => setActiveDialog("join")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl"
              >
                <Users size={18} />
                Join household
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setActiveDialog("join")}
              >
                <Users size={18} />
                Join household
              </Button>

              <Button
                variant="primary"
                onClick={() => setActiveDialog("create")}
              >
                <Plus size={18} />
                Create household
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {households.map((household) => (
                <Link
                  key={household.id}
                  href={`/households/${household.id}`}
                  className="rounded-2xl border border-border bg-card p-6 transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                      <House className="text-primary" size={24} />
                    </div>

                    <div>
                      <h2 className="font-semibold">{household.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {household.members.length}{" "}
                        {household.members.length === 1 ? "member" : "members"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground">
                    Invite code:{" "}
                    <span className="select-all font-mono font-semibold text-foreground">
                      {household.inviteCode}
                    </span>
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {apiMessage && (
          <p className="mt-4 text-center text-sm font-medium">{apiMessage}</p>
        )}

        {/* Create / Join Dialog */}
        {activeDialog && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              activeDialog === "create" ? "Create household" : "Join household"
            }
            onKeyDown={(event) => {
              if (event.key === "Escape") setActiveDialog(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (isSubmitting) return;
                if (activeDialog === "create" && householdName.trim())
                  void handleCreateHousehold();
                if (activeDialog === "join" && inviteCode.trim())
                  void handleJoinHousehold();
              }}
              className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Close dialog"
                onClick={() => setActiveDialog(null)}
                className="absolute right-4 top-4 w-9 rounded-lg p-0"
              >
                <X size={18} />
              </Button>

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                {activeDialog === "create" ? (
                  <House className="text-primary" size={23} />
                ) : (
                  <UserPlus className="text-primary" size={23} />
                )}
              </div>

              <h2 className="text-xl font-semibold">
                {activeDialog === "create"
                  ? "Create household"
                  : "Join household"}
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                {activeDialog === "create"
                  ? "Give your household a name to get started."
                  : "Enter the invitation code shared with you."}
              </p>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium">
                  {activeDialog === "create"
                    ? "Household name"
                    : "Invitation code"}
                </label>

                <Input
                  autoFocus
                  type="text"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm"
                  value={activeDialog === "create" ? householdName : inviteCode}
                  onChange={(e) => {
                    if (activeDialog === "create") {
                      setHouseholdName(e.target.value);
                    } else {
                      setInviteCode(e.target.value);
                    }
                  }}
                  placeholder={
                    activeDialog === "create"
                      ? "e.g. Xyz Family"
                      : "Enter your invite code"
                  }
                />
              </div>

              <Button
                disabled={
                  isSubmitting ||
                  (activeDialog === "create"
                    ? !householdName.trim()
                    : !inviteCode.trim())
                }
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting
                  ? "Please wait..."
                  : activeDialog === "create"
                    ? "Create household"
                    : "Join household"}
                <ArrowRight size={17} />
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
