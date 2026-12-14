import { hasAuthCallbackParams } from "./auth-callback-params";
import type { BrowserSupabase } from "./browser-auth-client";
import { getBrowserSupabase } from "./supabase-browser";

type EarlySessionRestoreSources = {
  /** The current page URL, or null outside the browser. */
  getCurrentUrl: () => URL | null;
  getSupabase: () => Pick<BrowserSupabase, "warmSession"> | null;
};

/**
 * Builds a function that starts reading/renewing the stored Auth session while
 * React still hydrates, so the token-renewal request overlaps hydration.
 *
 * It only warms the SDK: the session effect stays the source of truth and
 * calls restoreSession() itself. That call either joins this one while it is
 * pending (restoreSession coalesces concurrent calls) or, once it settled,
 * reads the already renewed session locally. Auth callbacks are skipped so
 * the PKCE code exchange always precedes any renewal. Only Auth state is
 * touched, never portfolio data.
 */
export function createEarlySessionRestore(
  sources: EarlySessionRestoreSources,
): () => void {
  let started = false;

  return function startEarlySessionRestore() {
    if (started) return;

    const currentUrl = sources.getCurrentUrl();
    if (!currentUrl || hasAuthCallbackParams(currentUrl)) return;

    const supabase = sources.getSupabase();
    if (!supabase) return;

    started = true;
    // Neither a rejection nor a resolved Auth error is reported here: the
    // client keeps the failure for the effect's own restoreSession() call.
    supabase.warmSession().catch(() => {});
  };
}

export const startEarlySessionRestore = createEarlySessionRestore({
  getCurrentUrl: () =>
    typeof window === "undefined" ? null : new URL(window.location.href),
  getSupabase: getBrowserSupabase,
});
