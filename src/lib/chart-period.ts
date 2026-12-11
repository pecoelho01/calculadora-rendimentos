import {
  performancePeriods,
  type PerformancePeriod,
} from "@/lib/portfolio/portfolio";

export const CHART_PERIOD_KEY = "rendimentos-chart-period-v1";

export function parseChartPeriod(
  value: string | null | undefined,
): PerformancePeriod {
  return performancePeriods.find((period) => period === value) ?? "Máximo";
}

const shortMonthFormatter = new Intl.DateTimeFormat("pt-PT", {
  month: "short",
  timeZone: "UTC",
});

/**
 * Axis label for a chart date, such as "dez 2024". pt-PT abbreviates months
 * with a trailing dot ("dez."), which the axis drops to stay compact. Uses
 * UTC, like the performance series.
 */
export function formatChartMonth(timestamp: number): string {
  const date = new Date(timestamp);
  const month = shortMonthFormatter.format(date).replace(/\.$/, "");

  return `${month} ${date.getUTCFullYear()}`;
}
