import type { Page } from "@playwright/test";

function isPhoneViewport(page: Page): boolean {
  return (page.viewportSize()?.width ?? 1440) <= 800;
}

/**
 * On phones the sort field and direction open from a button next to the
 * search. On desktop there is no such menu: the column headings sort. The
 * state filters are inline at every width.
 */
export async function openListSortMenu(
  page: Page,
  kind: "posições" | "transações",
) {
  if (!isPhoneViewport(page)) return;
  const summary = page.getByLabel(`Ordenação das ${kind}`, { exact: true });
  if (
    !(await summary
      .locator("..")
      .evaluate((element) => (element as HTMLDetailsElement).open))
  )
    await summary.click();
}

/**
 * Sorts by a field the way each layout allows: the select in the phone menu,
 * or the sortable column heading (by position) on desktop. Either way the
 * field starts with its default direction on phones. On desktop a heading
 * click on the already active column reverses it instead, so call this only
 * for a column that is not the current sort.
 */
export async function selectListSort(
  page: Page,
  kind: "posições" | "transações",
  sort: string,
  headingIndex: number,
) {
  if (isPhoneViewport(page)) {
    await openListSortMenu(page, kind);
    await page.getByLabel(`Ordenar ${kind} por`).selectOption(sort);
    return;
  }

  await page.locator("th").nth(headingIndex).getByRole("button").click();
}

/** Reverses the current order: the phone menu button or the active heading. */
export async function reverseListSort(
  page: Page,
  kind: "posições" | "transações",
) {
  if (isPhoneViewport(page)) {
    await openListSortMenu(page, kind);
    await page
      .getByRole("button", { name: "Ordenação descendente. Inverter ordem" })
      .or(
        page.getByRole("button", {
          name: "Ordenação ascendente. Inverter ordem",
        }),
      )
      .click();
    return;
  }

  await page.locator('th:not([aria-sort="none"])').getByRole("button").click();
}
