import {
  readLastPortfolioIds,
  writeLastPortfolioId,
  type LastPortfolioIds,
} from "@/lib/storage";
import type { AccountIdentity } from "./session/session-types";
import { portfolioPath } from "./workspace-routes";

export type StorageMode = keyof LastPortfolioIds;

export function storageModeFor(identity: AccountIdentity | null): StorageMode {
  return identity ? "account" : "local";
}

/** Returns the portfolio id remembered for this storage mode, if any. */
export function readRememberedPortfolioId(
  storageMode: StorageMode,
  storage?: Storage,
): string | undefined {
  return readLastPortfolioIds(storage)?.[storageMode];
}

/**
 * Picks the portfolio to open: the remembered one when it still exists,
 * otherwise the first. Returns `undefined` when there are no portfolios.
 */
export function choosePortfolio<Portfolio extends { id: string }>(
  portfolios: Portfolio[],
  rememberedId: string | undefined,
): Portfolio | undefined {
  const rememberedPortfolio = portfolios.find(
    (portfolio) => portfolio.id === rememberedId,
  );

  return rememberedPortfolio ?? portfolios[0];
}

/**
 * Chooses the portfolio to open, remembers the choice for this storage mode
 * and returns the path of its overview, or `null` without portfolios.
 */
export function chooseAndRememberPortfolioPath(
  portfolios: { id: string }[],
  storageMode: StorageMode,
  storage?: Storage,
): string | null {
  const portfolio = choosePortfolio(
    portfolios,
    readRememberedPortfolioId(storageMode, storage),
  );
  if (!portfolio) return null;

  writeLastPortfolioId(storageMode, portfolio.id, storage);

  return portfolioPath(portfolio.id);
}
