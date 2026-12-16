
export type ParseResult = {
  amountPaise: number | null;
  currency: "INR";
  merchant: string | null;
  category: string | null;
  paidAt: string | null;
  confidence: number;
  rationale: string;
  engine: "rules-v1";
};

function extractAmount(rawPayload: string): number | null {
  const amountPattern = /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{1,2})?)/gi;
  const matches = [...rawPayload.matchAll(amountPattern)];

  if (matches.length === 0) return null;

  const priorityKeywords =
    /\b(debited|paid|payment|transferred|sent)\b/i;

  const balanceKeywords =
    /\b(available balance|remaining balance|closing balance|balance)\b/i;

  let previousEnd = 0;
  let fallbackAmount: number | null = null;

  for (const match of matches) {
    const start = match.index ?? 0;
    const context = rawPayload.slice(previousEnd, start);

    previousEnd = start + match[0].length;

    if (balanceKeywords.test(context)) continue;

    const rupees = Number(match[1].replace(/,/g, ""));

    if (!Number.isFinite(rupees) || rupees <= 0) continue;

    const amountPaise = Math.round(rupees * 100);

    if (priorityKeywords.test(context)) {
      return amountPaise;
    }

    if (fallbackAmount === null) {
      fallbackAmount = amountPaise;
    }
  }

  return fallbackAmount;
}

function detectMerchant(rawPayload: string): string | null {
  const text = rawPayload.toLowerCase();

  const merchants = [
    { pattern: /swiggy|swiggy@/i, name: "Swiggy" },
    { pattern: /mseb power/i, name: "MSEB Power" },
    { pattern: /amazon pay india|amazon pay/i, name: "Amazon Pay India" },
    { pattern: /maid-sunita|sunita/i, name: "Sunita" },
    { pattern: /irctc/i, name: "IRCTC" },
    { pattern: /apollo pharmacy/i, name: "Apollo Pharmacy" },
  ];

  for (const merchant of merchants) {
    if (merchant.pattern.test(text)) return merchant.name;
  }

  // Fallback: the payee named after "to", e.g. "paid to BigBasket via UPI".
  const payee = rawPayload.match(
    /\bto\s+(?:VPA\s+)?(?!(?:your|the|a\/c|account|acct|ac)\b)([A-Za-z][A-Za-z0-9&'_-]*(?:\s+[A-Za-z0-9&'_-]+){0,3}?)(?=\s+(?:via|on|using|from|for|ref|upi|successful)\b|\s*@|\s*[.,;]|\s*$)/i
  );

  return payee ? payee[1].trim() : null;
}

function detectCategory(rawPayload: string): string | null {
  const text = rawPayload.toLowerCase();

  if (/swiggy|food|restaurant/i.test(text)) return "food";
  if (/mseb|electricity|power bill/i.test(text)) return "utilities";
  if (/amazon/i.test(text)) return "shopping";
  if (/maid|sunita|domestic help/i.test(text)) return "household";
  if (/irctc|train|ticket/i.test(text)) return "travel";
  if (/apollo pharmacy|pharmacy|medicine/i.test(text)) return "healthcare";

  return null;
}

export function parseService(rawPayload: string): ParseResult {
  const amountPaise = extractAmount(rawPayload);
  const merchant = detectMerchant(rawPayload);
  const category = detectCategory(rawPayload);

  const confidence =
    amountPaise === null
      ? 0
      : merchant !== null && category !== null
        ? 0.95
        : 0.7;

  const rationale =
    amountPaise === null
      ? "No recognizable INR amount was found."
      : "Amount extracted using INR currency patterns and rules.";

  return {
    amountPaise,
    currency: "INR",
    merchant,
    category,
    paidAt: null,
    confidence,
    rationale,
    engine: "rules-v1",
  };
}
