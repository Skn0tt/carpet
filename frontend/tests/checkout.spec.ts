import { test, expect } from "@playwright/test";

test("checkout flow", { tag: ["@smoke", "@checkout", "@P0"] }, async ({ page }) => {
  await page.goto("/");

  await page.getByRole("article", { name: "Persian Royal Heritage" }).getByRole('button', { name: "Buy" }).click();

  await page.getByRole('textbox', { name: "Shipping Address" }).fill("Globe Theater, London, UK");
  await page.getByRole("button", { name: "Calculate Shipping" }).click();

  await expect(page.getByRole('table')).toMatchAriaSnapshot(`
    - table:
      - row:
        - columnheader "Subtotal"
        - cell /\\$\\d+,\\d+\\.\\d+/
      - row:
        - columnheader "Shipping"
        - cell /\\$\\d+\\.\\d+/
      - row:
        - columnheader "Total"
        - cell /\\$\\d+,\\d+\\.\\d+/
      - button "Buy Now"
  `);
});
