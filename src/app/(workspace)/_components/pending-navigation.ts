/** The parts of a click that decide whether it navigates in this tab. */
export type NavigationClick = {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
};

/** A navigation that was started but whose page has not arrived yet. */
export type PendingNavigation = {
  /** Destination without query string. */
  targetPathname: string;
};

export function pathnameOfHref(href: string): string {
  return href.split(/[?#]/)[0];
}

/**
 * Only plain left clicks navigate in the current tab; modified clicks open a
 * new tab or window and must not change what the sidebar highlights.
 */
export function isPlainNavigationClick(click: NavigationClick): boolean {
  if (click.defaultPrevented) return false;
  if (click.button !== 0) return false;

  const hasModifier =
    click.metaKey || click.ctrlKey || click.shiftKey || click.altKey;

  return !hasModifier;
}

/**
 * Returns the pending navigation after a click on a link. Modified clicks
 * leave it untouched. Clicking the page already shown cancels a pending
 * navigation elsewhere, so the highlight returns to the real page.
 */
export function pendingNavigationAfterClick(
  click: NavigationClick,
  currentPathname: string,
  targetHref: string,
  previous: PendingNavigation | null,
): PendingNavigation | null {
  if (!isPlainNavigationClick(click)) return previous;

  const targetPathname = pathnameOfHref(targetHref);
  if (targetPathname === currentPathname) return null;

  return { targetPathname };
}
