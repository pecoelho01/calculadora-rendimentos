import type { Position } from "@/lib/portfolio/portfolio";

/** Formats a monetary value; null means the value is unknown, not zero. */
export function formatMoney(value: number | null, currency: string): string {
  if (value === null) return "—";

  return value.toLocaleString("pt-PT", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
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
  });
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";

  const sign = value >= 0 ? "+" : "";
  const formatted = value.toLocaleString("pt-PT", { maximumFractionDigits: 2 });

  return `${sign}${formatted}%`;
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
