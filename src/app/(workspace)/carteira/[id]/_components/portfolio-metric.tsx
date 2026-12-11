import { Icon, type IconName } from "@/components/icon";

type MetricHighlight = {
  text: string;
  trend: number | null;
};

type PortfolioMetricProps = {
  label: string;
  /** Small icon before the label, in the label's colour. */
  icon?: IconName;
  value: string;
  detail?: string;
  /** Coloured variation shown before the detail, such as "+550,00 €". */
  highlight?: MetricHighlight;
  featured?: boolean;
  trend?: number | null;
};

/** Gains and losses are plain green or red text; unknown values stay neutral. */
function trendClassName(trend: number | null | undefined) {
  if (trend === null || trend === undefined || trend === 0) return undefined;

  return trend > 0 ? "positive" : "negative";
}

export function PortfolioMetric({
  label,
  icon,
  value,
  detail,
  highlight,
  featured = false,
  trend,
}: PortfolioMetricProps) {
  const hasDetail = detail !== undefined || highlight !== undefined;

  return (
    <section className={featured ? "metric featured" : "metric"}>
      <div className="metric-label">
        {icon ? <Icon name={icon} /> : null}
        {label}
      </div>
      <strong className={trendClassName(trend)}>{value}</strong>
      {hasDetail ? (
        <small>
          {highlight ? (
            <span
              className={`metric-highlight ${trendClassName(highlight.trend) ?? ""}`}
            >
              {highlight.text}
            </span>
          ) : null}
          {highlight && detail ? " " : null}
          {detail}
        </small>
      ) : null}
    </section>
  );
}
