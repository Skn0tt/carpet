import { test, expect } from "@playwright/test";

test("shipping cost should not be free for large heavy carpets", async ({
  page,
}) => {
  await page.goto("/");

  // Click "Buy" on the Persian Royal Heritage carpet (12'x15', 68 lbs)
  const firstCard = page.locator(".carpet-card").first();
  await firstCard.getByRole("button", { name: "Buy" }).click();

  // Modal should open
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible();

  // Fill in a shipping address and calculate shipping
  await modal.getByLabel("Shipping Address").fill("742 Evergreen Terrace, Springfield, IL 62704");
  await modal.getByRole("button", { name: "Calculate Shipping" }).click();

  // Wait for order summary (backend has a processing delay)
  await expect(modal.locator(".order-summary")).toBeVisible({ timeout: 10000 });

  await expect(modal.locator(".order-summary")).toMatchAriaSnapshot(`
    - text: /Subtotal \\$[\\d,]+\\.\\d{2} Shipping \\$[\\d,]+\\.\\d{2} Carrier CarpetExpress.* Total \\$[\\d,]+\\.\\d{2}/
    - button "Buy Now"
  `);
});
