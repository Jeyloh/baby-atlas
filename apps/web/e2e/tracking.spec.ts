import { test, expect } from "./fixtures/auth";
import { cleanupTestData } from "./fixtures/database";
import { activityCard, quickAction, toast } from "./fixtures/home";

test.describe("Sleep Tracking", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("can start a sleep timer", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    await quickAction(authenticatedPage, "Søvn").click({ timeout: 10000 });

    await expect(quickAction(authenticatedPage, "Stopp Søvn")).toBeVisible({ timeout: 5000 });
  });

  test("can stop a sleep timer", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    await quickAction(authenticatedPage, "Søvn").click({ timeout: 10000 });
    const stopButton = quickAction(authenticatedPage, "Stopp Søvn");
    await expect(stopButton).toBeVisible({ timeout: 5000 });

    await stopButton.click();

    await expect(quickAction(authenticatedPage, "Søvn")).toBeVisible({ timeout: 5000 });
  });
});

test.describe("Feeding Tracking", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("can start breastfeeding timer", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    await activityCard(authenticatedPage, "Amming").click({ timeout: 10000 });
    await authenticatedPage.getByRole("dialog").getByRole("button", { name: /^Venstre/ }).click();

    await expect(toast(authenticatedPage, "Ammetidtaker startet")).toBeVisible({ timeout: 5000 });
  });

  test("can log bottle feeding", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    // No earlier bottle to repeat, so the quick action opens the form
    await quickAction(authenticatedPage, "Flaske").click({ timeout: 10000 });
    const dialog = authenticatedPage.getByRole("dialog");
    await dialog.getByRole("button", { name: "Lagre" }).click();

    await expect(toast(authenticatedPage, "Flaskemåltid registrert")).toBeVisible({ timeout: 5000 });
    await expect(dialog).not.toBeVisible();
  });
});

test.describe("Diaper Tracking", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("can log wet diaper", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);
    await expect(authenticatedPage).not.toHaveURL(/login/);

    await quickAction(authenticatedPage, "Tissebleie").click({ timeout: 10000 });

    await expect(authenticatedPage.getByRole("button", { name: "Angre" }).first()).toBeVisible({ timeout: 5000 });
  });

  test("can log dirty diaper", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    await quickAction(authenticatedPage, "Bæsjbleie").click({ timeout: 10000 });

    await expect(authenticatedPage.getByRole("button", { name: "Angre" }).first()).toBeVisible({ timeout: 5000 });
  });
});
