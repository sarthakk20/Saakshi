
import { loadEnvConfig } from "@next/env";
import type { EvidenceSource, ProposalStatus } from "@prisma/client";

loadEnvConfig(process.cwd());

const HOUSEHOLD_NAME = "Flat 4B";
const INVITE_CODE = "FLAT4B-PACK06-DEMO";

const RANGE_START = new Date("2026-11-01T00:00:00.000Z");
const RANGE_END = new Date("2026-11-15T00:00:00.000Z");

const entries: {
  key: string;
  source: EvidenceSource;
  rawPayload: string;
  amountPaise: number;
  merchant: string;
  shared: boolean;
  proposal: "AGREE" | "DISPUTE" | "NONE";
}[] = [
  { key: "01", source: "UPI_TEXT", rawPayload: "INR 450 debited to Swiggy", amountPaise: 45000, merchant: "Swiggy", shared: true, proposal: "AGREE" },
  { key: "02", source: "MANUAL", rawPayload: "Flat groceries", amountPaise: 120000, merchant: "Groceries", shared: true, proposal: "AGREE" },
  { key: "03", source: "RECEIPT_IMAGE", rawPayload: "INR 250 paid to MSEB Power", amountPaise: 25000, merchant: "MSEB Power", shared: true, proposal: "AGREE" },
  { key: "04", source: "VOICE", rawPayload: "INR 320 paid to Swiggy", amountPaise: 32000, merchant: "Swiggy", shared: true, proposal: "AGREE" },
  { key: "05", source: "UPI_TEXT", rawPayload: "INR 890 paid to Amazon Pay India", amountPaise: 89000, merchant: "Amazon Pay India", shared: true, proposal: "AGREE" },
  { key: "06", source: "MANUAL", rawPayload: "Shared household supplies", amountPaise: 60000, merchant: "Sunita", shared: true, proposal: "AGREE" },
  { key: "07", source: "UPI_TEXT", rawPayload: "INR 180 debited to IRCTC", amountPaise: 18000, merchant: "IRCTC", shared: true, proposal: "AGREE" },
  { key: "08", source: "RECEIPT_IMAGE", rawPayload: "INR 750 paid to Apollo Pharmacy", amountPaise: 75000, merchant: "Apollo Pharmacy", shared: true, proposal: "DISPUTE" },
  { key: "09", source: "VOICE", rawPayload: "INR 540 paid to Swiggy", amountPaise: 54000, merchant: "Swiggy", shared: true, proposal: "NONE" },
  { key: "10", source: "MANUAL", rawPayload: "Household groceries", amountPaise: 220000, merchant: "Groceries", shared: true, proposal: "NONE" },
  { key: "11", source: "UPI_TEXT", rawPayload: "INR 399 paid to Amazon Pay India", amountPaise: 39900, merchant: "Amazon Pay India", shared: true, proposal: "NONE" },
  { key: "12", source: "RECEIPT_IMAGE", rawPayload: "INR 500 paid to MSEB Power", amountPaise: 50000, merchant: "MSEB Power", shared: true, proposal: "NONE" },
  { key: "13", source: "MANUAL", rawPayload: "Personal Amazon purchase", amountPaise: 120000, merchant: "Amazon", shared: false, proposal: "NONE" },
  { key: "14", source: "UPI_TEXT", rawPayload: "INR 260 paid to Sunita", amountPaise: 26000, merchant: "Sunita", shared: true, proposal: "NONE" },
];

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  try {
    const { createEvidence } = await import("../src/lib/services/evidenceService");
    const { createProposal } = await import("../src/lib/services/proposalService");
    const { performProposalAction } = await import("../src/lib/services/proposalActionsService");
    const { createBrief } = await import("../src/lib/services/briefService");
    const { getHouseholdBalances } = await import("../src/lib/services/balanceService");

    const emailMappings = [
      ["Ananya", process.env.DEMO_ANANYA_EMAIL],
      ["Kabir", process.env.DEMO_KABIR_EMAIL],
      ["Third flatmate", process.env.DEMO_MEMBER3_EMAIL],
    ] as const;

    for (const [label, email] of emailMappings) {
      if (!email?.trim()) {
        throw new Error(`Missing email mapping for ${label}. Check .env.local.`);
      }
    }

    const emails = emailMappings.map(([, email]) =>
      email!.trim().toLowerCase()
    );

    if (new Set(emails).size !== 3) {
      throw new Error("The three demo email mappings must be different.");
    }

    const users = await prisma.user.findMany({
      where: { email: { in: emails } },
      select: { id: true, email: true },
    });

    if (users.length !== 3) {
      throw new Error(
        "Could not find all three Prisma users. Sign in to each demo account once, then rerun the seed."
      );
    }

    const userByEmail = new Map(
      users.map((user) => [user.email.toLowerCase(), user])
    );

    const ananya = userByEmail.get(emails[0])!;
    const kabir = userByEmail.get(emails[1])!;
    const third = userByEmail.get(emails[2])!;

    const members = [ananya, kabir, third];

    let household = await prisma.household.findUnique({
      where: { inviteCode: INVITE_CODE },
    });

    if (household && household.name !== HOUSEHOLD_NAME) {
      throw new Error(
        `Invite code already belongs to "${household.name}", not "${HOUSEHOLD_NAME}".`
      );
    }

    if (!household) {
      const nameCollision = await prisma.household.findFirst({
        where: { name: HOUSEHOLD_NAME },
      });

      if (nameCollision) {
        throw new Error(
          `A household named "${HOUSEHOLD_NAME}" already exists with another invite code. Check it before continuing.`
        );
      }

      household = await prisma.household.create({
        data: {
          name: HOUSEHOLD_NAME,
          inviteCode: INVITE_CODE,
          defaultSplit: { mode: "EQUAL" },
        },
      });
    }

    for (const [index, user] of members.entries()) {
      await prisma.membership.upsert({
        where: {
          householdId_userId: {
            householdId: household.id,
            userId: user.id,
          },
        },
        update: {
          active: true,
          role: index === 0 ? "ADMIN" : "MEMBER",
        },
        create: {
          householdId: household.id,
          userId: user.id,
          role: index === 0 ? "ADMIN" : "MEMBER",
          active: true,
        },
      });
    }

    const evidenceIds: string[] = [];

    for (let index = 0; index < entries.length; index++) {
      const entry = entries[index];
      const marker = `[SAKSHI_PACK06_SEED_${entry.key}]`;
      const rawPayload = `${marker} ${entry.rawPayload}`;

      let evidence = await prisma.evidence.findFirst({
        where: {
          householdId: household.id,
          rawPayload,
        },
        include: { spendDraft: true },
      });

      let isNewEvidence = false;

      if (!evidence) {
        isNewEvidence = true;

        const created = await createEvidence({
          householdId: household.id,
          createdById: ananya.id,
          source: entry.source,
          rawPayload,
          ...(entry.source === "MANUAL"
            ? {
                manual: {
                  amountPaise: entry.amountPaise,
                  merchant: entry.merchant,
                },
              }
            : {}),
        });

        evidence = await prisma.evidence.findUnique({
          where: { id: created.evidence.id },
          include: { spendDraft: true },
        });
      }

      if (!evidence?.spendDraft) {
        throw new Error(
          `Could not create spend draft for demo entry ${entry.key}.`
        );
      }

      if (evidence.source !== entry.source) {
        throw new Error(
          `Evidence source mismatch for demo entry ${entry.key}.`
        );
      }

      evidenceIds.push(evidence.id);

      if (isNewEvidence) {
        const paidAt = new Date(RANGE_START);
        paidAt.setUTCDate(paidAt.getUTCDate() + index);
        paidAt.setUTCHours(12, 0, 0, 0);

        await prisma.spendDraft.update({
          where: { evidenceId: evidence.id },
          data: {
            amountPaise: entry.amountPaise,
            merchant: entry.merchant,
            paidAt,
            isShared: entry.shared,
          },
        });
      }

      const existingProposal = await prisma.proposal.findFirst({
        where: { evidenceId: evidence.id },
        select: {
          id: true,
          status: true,
          householdId: true,
          payerId: true,
          shares: {
            select: {
              userId: true,
              amountPaise: true,
              involved: true,
            },
          },
        },
      });

      if (entry.proposal === "NONE") {
        if (existingProposal) {
          throw new Error(
            `Entry ${entry.key} is marked NONE but already has a proposal (${existingProposal.status}).`
          );
        }

        continue;
      }

      if (!entry.shared || !evidence.spendDraft.isShared) {
        throw new Error(
          `Entry ${entry.key} needs to be a shared expense before creating a proposal.`
        );
      }

      let proposalId: string;
      let proposalStatus: ProposalStatus;

      if (existingProposal) {
        const expectedUserIds = members
          .map((member) => member.id)
          .sort();

        const actualShares = [...existingProposal.shares].sort((a, b) =>
          a.userId.localeCompare(b.userId)
        );

        const actualUserIds = actualShares.map((share) => share.userId);
        const shareAmounts = actualShares.map((share) => share.amountPaise);

        const shareTotal = shareAmounts.reduce(
          (total, amount) => total + amount,
          0
        );

        const equalSplit =
          shareAmounts.length > 0 &&
          Math.max(...shareAmounts) - Math.min(...shareAmounts) <= 1;

        if (
          existingProposal.householdId !== household.id ||
          existingProposal.payerId !== ananya.id ||
          JSON.stringify(actualUserIds) !== JSON.stringify(expectedUserIds) ||
          actualShares.some((share) => !share.involved) ||
          evidence.spendDraft.amountPaise === null ||
          shareTotal !== evidence.spendDraft.amountPaise ||
          !equalSplit
        ) {
          throw new Error(
            `Existing proposal for entry ${entry.key} does not match the expected demo configuration.`
          );
        }

        proposalId = existingProposal.id;
        proposalStatus = existingProposal.status;
      } else {
        const created = await createProposal({
          householdId: household.id,
          evidenceId: evidence.id,
          payerId: ananya.id,
          involvedUserIds: members.map((member) => member.id),
          split: { mode: "EQUAL" },
          actorId: ananya.id,
        });

        proposalId = created.id;
        proposalStatus = "PROPOSED";
      }

      if (entry.proposal === "DISPUTE") {
        if (proposalStatus === "PROPOSED") {
          await performProposalAction({
            proposalId,
            actorId: kabir.id,
            type: "DISPUTE",
            payload: {
              reason: "Demo dispute: please verify this household expense.",
            },
          });
        } else if (proposalStatus !== "DISPUTED") {
          throw new Error(
            `Entry ${entry.key} should be DISPUTED but has status ${proposalStatus}.`
          );
        }

        const disputedProposal = await prisma.proposal.findUnique({
          where: { id: proposalId },
          select: { status: true },
        });

        if (disputedProposal?.status !== "DISPUTED") {
          throw new Error(
            `Entry ${entry.key} did not reach DISPUTED status. Current status: ${disputedProposal?.status ?? "missing"}.`
          );
        }

        continue;
      }

      if (proposalStatus === "AGREED") {
        continue;
      }

      if (proposalStatus !== "PROPOSED") {
        throw new Error(
          `Entry ${entry.key} should be AGREE but has status ${proposalStatus}.`
        );
      }

      const acceptedActions = await prisma.proposalAction.findMany({
        where: {
          proposalId,
          type: "ACCEPT",
        },
        select: { actorId: true },
      });

      const acceptedIds = new Set(
        acceptedActions.map((action) => action.actorId)
      );

      for (const member of members) {
        if (!acceptedIds.has(member.id)) {
          await performProposalAction({
            proposalId,
            actorId: member.id,
            type: "ACCEPT",
          });
        }
      }

      const updatedProposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        select: { status: true },
      });

      if (updatedProposal?.status !== "AGREED") {
        throw new Error(
          `Entry ${entry.key} did not reach AGREED status. Current status: ${updatedProposal?.status ?? "missing"}.`
        );
      }
    }

    const existingBrief = await prisma.weeklyBrief.findFirst({
      where: {
        householdId: household.id,
        createdById: ananya.id,
        rangeStart: RANGE_START,
        rangeEnd: RANGE_END,
      },
      select: { id: true },
    });

    if (!existingBrief) {
      await createBrief({
        householdId: household.id,
        rangeStart: RANGE_START,
        rangeEnd: RANGE_END,
        actorId: ananya.id,
      });
    }

    const [evidenceCount, agreedCount, disputedCount, settlementCount] =
      await Promise.all([
        prisma.evidence.count({
          where: {
            householdId: household.id,
            id: { in: evidenceIds },
          },
        }),
        prisma.proposal.count({
          where: {
            householdId: household.id,
            evidenceId: { in: evidenceIds },
            status: "AGREED",
          },
        }),
        prisma.proposal.count({
          where: {
            householdId: household.id,
            evidenceId: { in: evidenceIds },
            status: "DISPUTED",
          },
        }),
        prisma.settlement.count({
          where: { householdId: household.id },
        }),
      ]);

    const balanceResult = await getHouseholdBalances(household.id);

    console.log("\nPack 06 demo seed completed.");
    console.log(`Household: ${HOUSEHOLD_NAME}`);
    console.log(`Members: ${members.length}`);
    console.log(`Demo evidence records: ${evidenceCount}`);
    console.log(`Demo agreed proposals: ${agreedCount}`);
    console.log(`Demo disputed proposals: ${disputedCount}`);
    console.log(`Household settlement records: ${settlementCount}`);
    console.log(`Outstanding balance edges: ${balanceResult.nets.length}`);
    console.log(`Pending proposals: ${balanceResult.pendingProposals}`);
    console.log("Demo accounts: Ananya, Kabir, Third flatmate");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Pack 06 seed failed:", error);
  process.exitCode = 1;
});
