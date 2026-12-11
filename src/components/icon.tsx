import type { CSSProperties } from "react";

const paths = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5",
  moon: "M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2",
  system: "M3 4h18v13H3z M8 21h8 M12 17v4",

  panel: "M3 4h18v16H3z M9 4v16 M5.5 8h1 M5.5 12h1",
  edit: "M14 5l5 5 M4 20l5-1L21 7l-5-5L4 14z",
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  positions: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  transactions: "M3 7h17l-4-4 M21 17H4l4 4",
  info: "M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  plus: "M12 5v14 M5 12h14",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5",
  download: "M12 3v13 M7 11l5 5 5-5 M4 16v5h16v-5",
  external: "M14 3h7v7 M21 3 10 14 M10 3H3v18h18v-7",
  refresh:
    "M20 7v5h-5 M4 17v-5h5 M5.5 7a8 8 0 0 1 13-2L20 7 M4 17l1.5 2a8 8 0 0 0 13-2",
  search: "M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  wallet: "M3 6V4h15v4 M3 6v14h18V8H5a2 2 0 0 1-2-2 M21 12h-6v4h6",
  trend: "M3 17l6-6 4 4 8-11 M15 4h6v6",
  shield: "M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6",
  logout: "M9 4H4v16h5 M10 12h11 M17 8l4 4-4 4",
  close: "M6 6l12 12 M18 6 6 18",
  chevron: "M6 9l6 6 6-6",
  file: "M14 2H4v20h16V8z M14 2v6h6 M8 13h8 M8 17h5",
  user: "M20 21a8 8 0 0 0-16 0 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  filter: "M3 4h18l-7 8.5V19l-4 2v-8.5z",
  sort: "M7 4v16 M3 16l4 4 4-4 M17 20V4 M13 8l4-4 4 4",
  "arrow-left": "M19 12H5 M11 6l-6 6 6 6",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4",
  clock: "M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 12l3 3 5-6",
  cart: "M3 4h2l2.5 11h11L21 7H6 M9 20h.01 M18 20h.01",
  list: "M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  "arrow-down-right": "M7 7l10 10 M17 7v10H7",
  "arrow-up-right": "M7 17 17 7 M7 7h10v10",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  style,
}: {
  name: IconName;
  style?: CSSProperties;
}) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
