import type { Page } from "@playwright/test";

/**
 * On phones the sort field and direction open from a button next to the
 * search; on desktop they are always visible. The state filters are inline
 * at every width.
 */
export async function openListSortMenu(
  page: Page,
  kind: "posições" | "transações",
) {
  if ((page.viewportSize()?.width ?? 1440) > 800) return;
  const summary = page.getByLabel(`Ordenação das ${kind}`, { exact: true });
  if (
    !(await summary
      .locator("..")
      .evaluate((element) => (element as HTMLDetailsElement).open))
  )
    await summary.click();
}
