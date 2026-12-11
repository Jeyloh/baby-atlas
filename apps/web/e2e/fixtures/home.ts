import type { Page } from "@playwright/test";

/** A pinned quick action on the child home screen (default pins: Tissebleie, Bæsjbleie, Søvn, Flaske). */
export function quickAction(page: Page, name: string) {
  return page.getByRole("region", { name: "Snarveier" }).getByRole("button", { name, exact: true });
}

/** An activity card in "Siste aktivitet"; a tap opens its log form. */
export function activityCard(page: Page, name: string) {
  return page.getByRole("region", { name: "Siste aktivitet" }).getByRole("button", { name: new RegExp(`^${name} `) });
}

export function toast(page: Page, text: string) {
  return page.getByText(text, { exact: true }).first();
}
