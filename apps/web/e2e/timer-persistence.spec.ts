import { test, expect } from "./fixtures/auth";
import { cleanupTestData } from "./fixtures/database";
import { quickAction } from "./fixtures/home";

test.describe("Timer Persistence", () => {
  test.afterEach(async ({ authenticatedPage }) => {
    await cleanupTestData(authenticatedPage);
  });

  test("timer survives page refresh", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    // Should not be redirected to login
    await expect(authenticatedPage).not.toHaveURL(/login/);

    // Start a sleep timer
    await quickAction(authenticatedPage, "Søvn").click({ timeout: 10000 });

    // Verify timer is running
    await expect(
      quickAction(authenticatedPage, "Stopp Søvn")
    ).toBeVisible({ timeout: 5000 });

    // Refresh the page
    await authenticatedPage.reload();

    // Timer should still be running after refresh
    await expect(
      quickAction(authenticatedPage, "Stopp Søvn")
    ).toBeVisible({ timeout: 5000 });
  });

  test("timer persists in localStorage", async ({ authenticatedPage, testData }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    // Start a sleep timer
    await quickAction(authenticatedPage, "Søvn").click({ timeout: 10000 });

    // Wait for timer to be visible
    await expect(
      quickAction(authenticatedPage, "Stopp Søvn")
    ).toBeVisible({ timeout: 5000 });

    // Check localStorage
    const timers = await authenticatedPage.evaluate(() => {
      return localStorage.getItem("baby-atlas-timers");
    });

    expect(timers).not.toBeNull();
    const parsedTimers = JSON.parse(timers!);
    expect(parsedTimers.state.timers).toBeDefined();
    expect(Object.keys(parsedTimers.state.timers).length).toBeGreaterThan(0);
  });

  test("timer shows elapsed time after refresh", async ({
    authenticatedPage,
    testData,
  }) => {
    await authenticatedPage.goto(`/dashboard/${testData.child.id}`);

    // Start a sleep timer
    await quickAction(authenticatedPage, "Søvn").click({ timeout: 10000 });

    // Wait for timer
    await expect(
      quickAction(authenticatedPage, "Stopp Søvn")
    ).toBeVisible({ timeout: 5000 });

    // Wait a few seconds
    await authenticatedPage.waitForTimeout(2000);

    // Refresh
    await authenticatedPage.reload();

    // Timer should still be visible
    await expect(
      quickAction(authenticatedPage, "Stopp Søvn")
    ).toBeVisible({ timeout: 5000 });

    // The running quick action shows the elapsed time (m:ss)
    await expect(quickAction(authenticatedPage, "Stopp Søvn")).toContainText(/\d+:\d{2}/);
  });
});
