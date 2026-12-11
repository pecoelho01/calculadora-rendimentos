"use client";

import {
  createContext,
  useContext,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  pendingNavigationAfterClick,
  type PendingNavigation,
} from "./pending-navigation";

type PendingNavigationContextValue = {
  pending: PendingNavigation | null;
  /** Call from a link's `onClick` to highlight its destination right away. */
  markPendingNavigation: (event: MouseEvent, targetHref: string) => void;
};

const PendingNavigationContext =
  createContext<PendingNavigationContextValue | null>(null);

/**
 * Shared by the sidebar and the mobile navigation so both highlight the same
 * destination between the click and the arrival of the new page. It only
 * holds a pathname, never portfolio data.
 */
export function PendingNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [pending, setPending] = useState<PendingNavigation | null>(null);
  const [lastPathname, setLastPathname] = useState(pathname);

  // The first change of pathname means the page arrived (or the user went
  // back or was redirected), so the mark is dropped for good. Adjusting state
  // during render avoids a frame with the old highlight.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setPending(null);
  }

  function markPendingNavigation(event: MouseEvent, targetHref: string) {
    setPending(
      pendingNavigationAfterClick(event, pathname, targetHref, pending),
    );
  }

  return (
    <PendingNavigationContext.Provider
      value={{ pending, markPendingNavigation }}
    >
      {children}
    </PendingNavigationContext.Provider>
  );
}

export function usePendingNavigation(): PendingNavigationContextValue {
  const context = useContext(PendingNavigationContext);
  if (!context) {
    throw new Error(
      "usePendingNavigation must be used inside PendingNavigationProvider",
    );
  }

  return context;
}
