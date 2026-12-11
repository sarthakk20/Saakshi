
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  buildBriefAggregate,
  escapeBriefHtml,
  formatBriefRupees,
} from "@/lib/services/briefHelpers";

type BriefInput = {
  householdId: string;
  rangeStart: Date;
  rangeEnd: Date;
  actorId: string;
};

export class BriefServiceError extends Error {
  constructor(
    public code: "VALIDATION_ERROR" | "NOT_FOUND" | "FORBIDDEN",
    message: string
  ) {
    super(message);
    this.name = "BriefServiceError";
  }
}

function formatBriefDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// rangeEnd is exclusive, so subtract one day for display.
function getInclusiveEndDate(exclusiveEnd: Date) {
  const date = new Date(exclusiveEnd);
  date.setUTCDate(date.getUTCDate() - 1);
  return date;
}

export async function createBrief(input: BriefInput) {
  if (
    !input.householdId ||
    !(input.rangeStart instanceof Date) ||
    !(input.rangeEnd instanceof Date) ||
    !Number.isFinite(input.rangeStart.getTime()) ||
    !Number.isFinite(input.rangeEnd.getTime()) ||
    input.rangeStart >= input.rangeEnd
  ) {
    throw new BriefServiceError(
      "VALIDATION_ERROR",
      "A valid household and date range are required."
    );
  }

  // Verify that the user is an active household member.
  const membership = await prisma.membership.findFirst({
    where: {
      householdId: input.householdId,
      userId: input.actorId,
      active: true,
    },
    select: { id: true },
  });

  if (!membership) {
    throw new BriefServiceError(
      "FORBIDDEN",
      "You are not an active member of this household."
    );
  }

  // Verify that the household exists.
  const household = await prisma.household.findUnique({
    where: { id: input.householdId },
    select: { id: true },
  });

  if (!household) {
    throw new BriefServiceError(
      "NOT_FOUND",
      "Household not found."
    );
  }

  // Fetch agreed shared expenses within the requested date range.
  // The end boundary is exclusive.
  const proposals = await prisma.proposal.findMany({
    where: {
      householdId: input.householdId,
      status: "AGREED",
      spendDraft: {
        isShared: true,
        OR: [
          {
            paidAt: {
              gte: input.rangeStart,
              lt: input.rangeEnd,
            },
          },
          {
            paidAt: null,
            evidence: {
              createdAt: {
                gte: input.rangeStart,
                lt: input.rangeEnd,
              },
            },
          },
        ],
      },
    },
    select: {
      spendDraft: {
        select: {
          amountPaise: true,
          merchant: true,
          category: true,
          paidAt: true,
          evidence: {
            select: { createdAt: true },
          },
        },
      },
    },
  });

  // Build totals exclusively from database records.
  let aggregateData;

  try {
    aggregateData = buildBriefAggregate(
      proposals.map(({ spendDraft }) => ({
        merchant: spendDraft.merchant,
        category: spendDraft.category,
        amountPaise: spendDraft.amountPaise,
      }))
    );
  } catch {
    throw new BriefServiceError(
      "VALIDATION_ERROR",
      "Brief total exceeds the supported safe integer range."
    );
  }

  const aggregate = {
    ...aggregateData,
    rangeStart: input.rangeStart.toISOString(),
    rangeEnd: input.rangeEnd.toISOString(),
  };

  const displayEndDate = getInclusiveEndDate(input.rangeEnd);

  // Generate Markdown from the verified aggregate.
  const markdown = [
    "# Household Weekly Brief",
    "",
    `Period: ${formatBriefDate(input.rangeStart)} \u2013 ${formatBriefDate(displayEndDate)}`,
    "",
    `**Total agreed spending:** ${formatBriefRupees(aggregate.totalPaise)}`,
    `**Number of expenses:** ${aggregate.expenseCount}`,
    "",
    "## Category totals",
    ...(aggregate.categories.length
      ? aggregate.categories.map(
          (item) =>
            `- ${item.category}: ${formatBriefRupees(item.amountPaise)} (${item.count} expenses)`
        )
      : ["No agreed spending recorded during this period."]),
  ].join("\n");

  // Generate escaped HTML from the same aggregate.
  const html = [
    "<h1>Household Weekly Brief</h1>",
    `<p>Period: ${escapeBriefHtml(formatBriefDate(input.rangeStart))} \u2013 ${escapeBriefHtml(formatBriefDate(displayEndDate))}</p>`,
    `<p><strong>Total agreed spending:</strong> ${formatBriefRupees(aggregate.totalPaise)}</p>`,
    `<p><strong>Number of expenses:</strong> ${aggregate.expenseCount}</p>`,
    "<h2>Category totals</h2>",
    aggregate.categories.length
      ? `<ul>${aggregate.categories
          .map(
            (item) =>
              `<li>${escapeBriefHtml(item.category)}: ${formatBriefRupees(item.amountPaise)} (${item.count} expenses)</li>`
          )
          .join("")}</ul>`
      : "<p>No agreed spending recorded during this period.</p>",
  ].join("");

  // Save the database-backed brief.
  const brief = await prisma.weeklyBrief.create({
    data: {
      householdId: input.householdId,
      rangeStart: input.rangeStart,
      rangeEnd: input.rangeEnd,
      aggregate: aggregate satisfies Prisma.InputJsonValue,
      narrative: null,
      createdById: input.actorId,
    },
  });

  return {
    brief,
    markdown,
    html,
  };
}
