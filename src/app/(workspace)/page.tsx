"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  chooseAndRememberPortfolioPath,
  storageModeFor,
} from "./_components/last-portfolio-choice";
import { RouteLoading } from "./_components/route-loading";
import { usePendingNavigation } from "./_components/pending-navigation-provider";
import { usePortfoliosContext } from "./_components/portfolios-provider";
import { usePrefetchRememberedPortfolio } from "./_components/use-prefetch-remembered-portfolio";
import {
  PORTFOLIOS_PATH,
  RETURN_PARAM,
  readReturnUrl,
} from "./_components/workspace-routes";

/**
 * `/` is the entry page. Until a storage mode is chosen, SessionGate shows the
 * welcome screen here (login, account creation or continuing without a
 * session). Once inside, visitors continue to the link they first opened or
 * straight to the overview of their last portfolio, without stopping at
 * `/carteira`. The redirect runs in the browser so `/` still answers without
 * an HTTP redirect, as the deployment smoke test expects.
 */
export default function EntryPage() {
  const router = useRouter();
  const { pending } = usePendingNavigation();
  const { portfolios, ready, storageBroken, identity } = usePortfoliosContext();
  // A string, unlike `identity`, is stable between renders.
  const storageMode = storageModeFor(identity);
  // A link the user already clicked must not be overridden by this redirect.
  const userIsNavigating = pending !== null;

  // Without a return link, the remembered portfolio route loads in parallel
  // with the account request.
  usePrefetchRememberedPortfolio(storageMode, !userIsNavigating);

  // A return link wins over the remembered portfolio and needs no storage.
  useEffect(() => {
    if (userIsNavigating) return;

    const returnUrl = readReturnUrl(window.location);
    if (!returnUrl) return;

    router.replace(nextPathAfterEntry(window.location, returnUrl));
  }, [router, userIsNavigating]);

  useEffect(() => {
    if (userIsNavigating) return;
    if (readReturnUrl(window.location)) return;

    // Portfolios only exist once the storage has been read.
    if (!ready) return;

    // `/carteira` shows the empty state or the storage warning.
    let destination = PORTFOLIOS_PATH;
    if (storageBroken === null) {
      const chosenPath = chooseAndRememberPortfolioPath(
        portfolios,
        storageMode,
      );
      if (chosenPath) destination = chosenPath;
    }

    router.replace(
      nextPathAfterEntry(
        window.location,
        new URL(destination, window.location.origin),
      ),
    );
  }, [portfolios, ready, router, storageBroken, storageMode, userIsNavigating]);

  // Faded in after a short delay by the CSS, so quick starts do not flash it.
  return <RouteLoading />;
}

/**
 * Builds the path to continue to and keeps the other query parameters, such
 * as auth callback markers. Parameters already present in the destination
 * take precedence.
 */
function nextPathAfterEntry(location: Location, destination: URL): string {
  const params = new URLSearchParams(location.search);
  params.delete(RETURN_PARAM);

  for (const [name, value] of params) {
    if (!destination.searchParams.has(name))
      destination.searchParams.append(name, value);
  }

  return `${destination.pathname}${destination.search}${destination.hash}`;
}
