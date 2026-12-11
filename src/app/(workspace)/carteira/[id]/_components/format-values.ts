import type { Position } from "@/lib/portfolio/portfolio";

/**
 * pt-PT only groups thousands from five digits ("7775,00" but "10 685,37").
 * Displayed amounts always group so values of different sizes line up;
 * CSV, exports and backups never go through these functions.
 */
const alwaysGroup = { useGrouping: "always" } as const;

/** Formats a monetary value; null means the value is unknown, not zero. */
export function formatMoney(value: number | null, currency: string): string {
  if (value === null) return "—";

  return value.toLocaleString("pt-PT", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    ...alwaysGroup,
  });
}

/** Like formatMoney, with an explicit sign for gains and losses. */
export function formatSignedMoney(
  value: number | null,
  currency: string,
): string {
  if (value === null) return "—";

  return value.toLocaleString("pt-PT", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
    ...alwaysGroup,
  });
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";

  const sign = value >= 0 ? "+" : "";
  const formatted = value.toLocaleString("pt-PT", {
    maximumFractionDigits: 2,
    ...alwaysGroup,
  });

  return `${sign}${formatted}%`;
}

/** Share quantity: up to 8 decimals, grouped like the amounts. */
export function formatQuantity(value: number): string {
  return value.toLocaleString("pt-PT", {
    maximumFractionDigits: 8,
    ...alwaysGroup,
  });
}

/** Percentage with an explicit sign for gains and losses, none for zero. */
export function formatSignedPercent(value: number | null): string {
  if (value === null) return "—";

  const formatted = value.toLocaleString("pt-PT", {
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
    ...alwaysGroup,
  });

  return `${formatted}%`;
}

/** Number of positions still held; closed positions keep zero shares. */
export function countOpenPositions(positions: Position[]): number {
  return positions.filter((position) => position.shares > 0).length;
}

/** "1 ativo", "3 ativos": the count shown under the allocation total. */
export function formatAssetCount(count: number): string {
  return count === 1 ? "1 ativo" : `${count} ativos`;
}

/** Two-letter asset monogram from the ticker: "CSPX" → "CS", "SXR8.DE" → "SX". */
export function formatAssetMonogram(ticker: string): string {
  const letters = ticker.replace(/[^\p{L}\p{N}]/gu, "");

  return (letters || ticker).slice(0, 2).toLocaleUpperCase("pt-PT");
}
