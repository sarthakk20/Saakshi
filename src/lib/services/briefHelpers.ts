
export type CategoryTotal = {
  category: string;
  amountPaise: number;
  count: number;
};

export type BriefExpenseInput = {
  merchant: string | null;
  category: string | null;
  amountPaise: number | null;
};

export type BriefAggregate = {
  totalPaise: number;
  expenseCount: number;
  categories: CategoryTotal[];
  expenses: {
    merchant: string;
    category: string;
    amountPaise: number;
  }[];
};

export function buildBriefAggregate(
  items: BriefExpenseInput[]
): BriefAggregate {
  let totalPaise = 0;

  const categoryMap = new Map<string, CategoryTotal>();

  const expenses: BriefAggregate["expenses"] = [];

  for (const item of items) {
    const amount = item.amountPaise;

    if (
      amount === null ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      continue;
    }

    totalPaise += amount;

    if (!Number.isSafeInteger(totalPaise)) {
      throw new Error("Brief total exceeds the safe integer range.");
    }

    const category = item.category?.trim() || "Uncategorized";

    const current = categoryMap.get(category) ?? {
      category,
      amountPaise: 0,
      count: 0,
    };

    current.amountPaise += amount;

    if (!Number.isSafeInteger(current.amountPaise)) {
      throw new Error("Category total exceeds the safe integer range.");
    }

    current.count += 1;
    categoryMap.set(category, current);

    expenses.push({
      merchant: item.merchant?.trim() || "Unknown merchant",
      category,
      amountPaise: amount,
    });
  }

  const categories = [...categoryMap.values()].sort(
    (a, b) => b.amountPaise - a.amountPaise
  );

  return {
    totalPaise,
    expenseCount: expenses.length,
    categories,
    expenses,
  };
}

export function escapeBriefHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export function formatBriefRupees(amountPaise: number): string {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    throw new Error("Invalid paise amount.");
  }

  return `\u20B9${(amountPaise / 100).toFixed(2)}`;
}
