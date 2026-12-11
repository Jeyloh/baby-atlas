import { test, expect } from "./fixtures/auth";
import { cleanupTestData } from "./fixtures/database";
import { quickAction, toast } from "./fixtures/home";

test.describe("Realtime Updates", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("diaper log completes successfully", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    await quickAction(authenticatedPage, "Tissebleie").click({ timeout: 10000 });

    await expect(authenticatedPage.getByRole("button", { name: "Angre" }).first()).toBeVisible({ timeout: 5000 });
  });

  test("bottle feeding log completes successfully", async ({
    authenticatedPage,
    testData,
  }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    await quickAction(authenticatedPage, "Flaske").click({ timeout: 10000 });
    await authenticatedPage.getByRole("dialog").getByRole("button", { name: "Lagre" }).click();

    await expect(toast(authenticatedPage, "Flaskemåltid registrert")).toBeVisible({ timeout: 5000 });
  });
});

test.describe("Optimistic Updates", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("timer starts quickly", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    const sleepButton = quickAction(authenticatedPage, "Søvn");
    await expect(sleepButton).toBeVisible({ timeout: 10000 });

    const startTime = Date.now();
    await sleepButton.click();

    // Quick actions update the screen before the server answers
    await expect(quickAction(authenticatedPage, "Stopp Søvn")).toBeVisible({ timeout: 3000 });
    expect(Date.now() - startTime).toBeLessThan(3000);
  });

  test("diaper log action completes quickly", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    const wetButton = quickAction(authenticatedPage, "Tissebleie");
    await expect(wetButton).toBeVisible({ timeout: 10000 });

    const startTime = Date.now();
    await wetButton.click();

    await expect(authenticatedPage.getByRole("button", { name: "Angre" }).first()).toBeVisible({ timeout: 3000 });
    expect(Date.now() - startTime).toBeLessThan(3000);
  });
});
