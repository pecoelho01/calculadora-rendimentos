"use client";

import { useRef, useState } from "react";

export type AllocationSlice = {
  id: string;
  label: string;
  /** Optional secondary text in the legend, such as the asset name. */
  description?: string;
  percent: number;
  color: string;
};

const percentLabel = (value: number) =>
  `${value.toLocaleString("pt-PT", { maximumFractionDigits: 1 })}%`;

// Split each arc in two so a single 100% slice also forms a complete ring.
function ringSegment(start: number, percent: number) {
  const point = (radius: number, angle: number) => {
    const radians = (angle * Math.PI) / 180;
    return `${80 + radius * Math.cos(radians)},${80 + radius * Math.sin(radians)}`;
  };
  const middle = start + percent * 1.8;
  const end = start + percent * 3.6;
  return `M ${point(80, start)} A 80 80 0 0 1 ${point(80, middle)} A 80 80 0 0 1 ${point(80, end)} L ${point(62, end)} A 62 62 0 0 0 ${point(62, middle)} A 62 62 0 0 0 ${point(62, start)} Z`;
}

type AllocationLegendItemProps = {
  slice: AllocationSlice;
  isActive: boolean;
  isSelected: boolean;
  onHover: (sliceId: string | null) => void;
  onFocusChange: (sliceId: string | null) => void;
  onToggle: () => void;
};

/**
 * Splits a formatted amount ("10 685,37 US$") at its last space so the
 * currency can wrap onto its own line instead of breaking inside the number.
 */
function DonutAmount({ value }: { value: string }) {
  const lastSpaceIndex = value.search(/\s\S*$/);
  if (lastSpaceIndex === -1) return <>{value}</>;

  return (
    <>
      <span className="donut-amount-part">
        {value.slice(0, lastSpaceIndex)}
      </span>{" "}
      <span className="donut-amount-part">
        {value.slice(lastSpaceIndex + 1)}
      </span>
    </>
  );
}

function AllocationLegendItem({
  slice,
  isActive,
  isSelected,
  onHover,
  onFocusChange,
  onToggle,
}: AllocationLegendItemProps) {
  return (
    <div>
      <button
        className={isActive ? "allocation-slice active" : "allocation-slice"}
        aria-label={`${slice.label}: ${percentLabel(slice.percent)}`}
        aria-pressed={isSelected}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") onHover(slice.id);
        }}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onFocusChange(slice.id)}
        onBlur={() => onFocusChange(null)}
        onClick={onToggle}
      >
        <span className="allocation-slice-label">
          <i
            className="dot"
            style={{ background: slice.color }}
          />
          <span className="allocation-slice-name">{slice.label}</span>
          {slice.description ? (
            <small className="allocation-slice-description">
              {slice.description}
            </small>
          ) : null}
        </span>
        <strong>{percentLabel(slice.percent)}</strong>
      </button>
    </div>
  );
}

export function AllocationDonut({
  slices,
  label,
  centerLabel,
  centerValue,
  valueFirst = false,
}: {
  slices: AllocationSlice[];
  label: string;
  centerLabel: string;
  centerValue: string;
  /** Shows the centre value above its label (the DOM keeps label first). */
  valueFirst?: boolean;
}) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const active = slices.find(
    (slice) => slice.id === (hovered ?? focused ?? selected),
  );
  const clear = () => {
    setHovered(null);
    setFocused(null);
    setSelected(null);
  };
  return (
    <div
      ref={chartRef}
      className="allocation-visual"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") clear();
      }}
    >
      <div
        className="donut interactive-donut"
        role="img"
        aria-label={
          active
            ? `${label}: ${active.label}, ${percentLabel(active.percent)}`
            : label
        }
      >
        <svg
          viewBox="0 0 160 160"
          aria-hidden="true"
        >
          {slices.map((slice, index) => {
            const start =
              -90 +
              slices
                .slice(0, index)
                .reduce((sum, item) => sum + item.percent * 3.6, 0);
            return slice.percent > 0 ? (
              <path
                key={slice.id}
                d={ringSegment(start, slice.percent)}
                fill={slice.color}
                className={
                  active && active.id !== slice.id ? "slice-muted" : undefined
                }
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHovered(slice.id);
                }}
                onPointerLeave={() => setHovered(null)}
                onPointerDown={() => {
                  chartRef.current?.focus({ preventScroll: true });
                  setSelected((current) =>
                    current === slice.id ? null : slice.id,
                  );
                }}
              />
            ) : null;
          })}
        </svg>
        <div
          className={valueFirst ? "donut-center value-first" : "donut-center"}
        >
          <small className="donut-default">{centerLabel}</small>
          <strong className="donut-default">
            <DonutAmount value={centerValue} />
          </strong>
          {active ? (
            <>
              <small className="donut-selection">{active.label}</small>
              <strong className="donut-selection">
                {percentLabel(active.percent)}
              </strong>
            </>
          ) : null}
        </div>
      </div>
      <div className="allocation-list">
        {slices.map((slice) => (
          <AllocationLegendItem
            key={slice.id}
            slice={slice}
            isActive={active?.id === slice.id}
            isSelected={selected === slice.id}
            onHover={setHovered}
            onFocusChange={setFocused}
            onToggle={() =>
              setSelected(selected === slice.id ? null : slice.id)
            }
          />
        ))}
      </div>
    </div>
  );
}
