import { expect, test } from "@playwright/test";

test("admin tabs refresh their role when the shared session changes", async ({
  browser,
}) => {
  let currentRole: "owner" | "seo" = "owner";
  const context = await browser.newContext();
  await context.route("**/api/admin/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill({ json: { ok: true, role: currentRole } });
      return;
    }
    if (path === "/overview") {
      await route.fulfill({ json: { ok: true, counts: {} } });
      return;
    }
    if (path === "/customers") {
      await route.fulfill({ json: { ok: true, items: [] } });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [] } });
  });

  const ownerTab = await context.newPage();
  await ownerTab.goto("/vistar-console");
  await expect(ownerTab.getByText("Owner", { exact: true })).toBeVisible();
  await ownerTab
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "Customers", exact: true })
    .click();
  await expect(ownerTab.getByRole("heading", { name: "Customer directory" })).toBeVisible();

  const seoTab = await context.newPage();
  currentRole = "seo";
  await seoTab.goto("/vistar-console");
  await expect(seoTab.getByText("SEO editor", { exact: true })).toBeVisible();
  await seoTab.evaluate(() =>
    localStorage.setItem("vistar-admin-session-changed", String(Date.now())),
  );

  await expect(ownerTab.getByText("SEO editor", { exact: true })).toBeVisible();
  await expect(ownerTab.getByRole("button", { name: "Customers", exact: true })).toHaveCount(0);
  await expect(ownerTab.getByRole("heading", { name: "Continue working" })).toBeVisible();
  await context.close();
});

test("an expired session keeps the SEO form open and resumes after sign-in", async ({
  browser,
}) => {
  let authenticated = true;
  let savedSeo: Record<string, unknown> | null = null;
  let saveRequestId = "";
  let putAttempts = 0;
  const context = await browser.newContext();
  await context.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill(
        authenticated
          ? { json: { ok: true, role: "seo" } }
          : {
              status: 401,
              json: {
                ok: false,
                code: "UNAUTHENTICATED",
                message: "Please sign in to access the admin panel.",
              },
            },
      );
      return;
    }
    if (path === "/login") {
      authenticated = true;
      await route.fulfill({ json: { ok: true, role: "seo" } });
      return;
    }
    if (path === "/seo" && request.method() === "GET") {
      await route.fulfill({
        json: {
          ok: true,
          capabilities: { stablePageIds: true },
          items: [],
        },
      });
      return;
    }
    if (path === "/seo" && request.method() === "PUT") {
      putAttempts += 1;
      if (!authenticated) {
        await route.fulfill({
          status: 401,
          json: {
            ok: false,
            code: "UNAUTHENTICATED",
            message: "Please sign in to access the admin panel.",
          },
        });
        return;
      }
      savedSeo = request.postDataJSON() as Record<string, unknown>;
      saveRequestId = request.headers()["x-request-id"] || "";
      await route.fulfill({
        json: { ok: true, item: { ...savedSeo, _id: "seo-home" } },
      });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [], counts: {} } });
  });

  const page = await context.newPage();
  await page.goto("/vistar-console");
  await expect(page.getByText("SEO editor", { exact: true })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "SEO workspace", exact: true })
    .click();
  await page.getByRole("button", { name: /Choose for SEO edit/ }).first().click();
  await page.getByLabel("Search title").fill("Home SEO title for recovery");
  await page
    .getByLabel("Search description (meta description shown to search engines)")
    .fill("A valid test description that stays in the SEO form after session expiry.");

  authenticated = false;
  await page.getByRole("button", { name: /SEO settings/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Sign in again to continue")).toBeVisible();
  await expect(dialog).toContainText("unsaved values are still here");
  await dialog.getByLabel("Username").fill("seo-editor");
  await dialog.getByLabel("Password").fill("test-password");
  await dialog.getByRole("button", { name: "Sign in and continue" }).click();
  await expect(dialog).toHaveCount(0);
  expect(putAttempts).toBe(2);

  await expect(page.getByLabel("Search title")).toHaveValue(
    "Home SEO title for recovery",
  );
  await expect(
    page.getByLabel("Search description (meta description shown to search engines)"),
  ).toHaveValue(
    "A valid test description that stays in the SEO form after session expiry.",
  );
  await page.getByRole("button", { name: /SEO settings/ }).click();
  await expect.poll(() => savedSeo).toMatchObject({
    pageId: "home",
    path: "/",
    title: "Home SEO title for recovery",
    noindex: false,
  });
  expect(saveRequestId).toMatch(/^[a-zA-Z0-9-]{8,80}$/);
  await context.close();
});

test("a 400 save shows the field error and request ID without clearing SEO input", async ({
  page,
}) => {
  let putAttempts = 0;
  await page.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill({ json: { ok: true, role: "seo" } });
      return;
    }
    if (path === "/seo" && request.method() === "GET") {
      await route.fulfill({
        json: {
          ok: true,
          capabilities: { stablePageIds: true },
          items: [],
        },
      });
      return;
    }
    if (path === "/seo" && request.method() === "PUT") {
      putAttempts += 1;
      await route.fulfill({
        status: 400,
        json: {
          ok: false,
          code: "VALIDATION_ERROR",
          message: "Check the SEO fields and limits.",
          errors: { title: ["Use a more descriptive search title."] },
          requestId: "e2e-validation-400",
        },
      });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [], counts: {} } });
  });

  await page.goto("/vistar-console");
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "SEO workspace", exact: true })
    .click();
  await page.getByRole("button", { name: /Choose for SEO edit/ }).first().click();
  await page.getByLabel("Search title").fill("Keep this title after the error");
  await page
    .getByLabel("Search description (meta description shown to search engines)")
    .fill("A valid test description for checking the shared admin error handler.");
  await page.getByRole("button", { name: "Save SEO settings" }).click();

  await expect.poll(() => putAttempts).toBe(1);
  const alert = page.locator('p[role="alert"]').filter({
    hasText: "e2e-validation-400",
  });
  await expect(alert).toContainText("VALIDATION_ERROR");
  await expect(alert).toContainText("title: Use a more descriptive search title.");
  await expect(alert).toContainText("Request ID: e2e-validation-400");
  await expect(page.getByLabel("Search title")).toHaveValue(
    "Keep this title after the error",
  );
  await expect(
    page.getByLabel("Search description (meta description shown to search engines)"),
  ).toHaveValue(
    "A valid test description for checking the shared admin error handler.",
  );
});

test("selecting Home loads its registered route and saved noindex value", async ({
  page,
}) => {
  await page.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill({ json: { ok: true, role: "seo" } });
      return;
    }
    if (path === "/seo") {
      await route.fulfill({
        json: {
          ok: true,
          capabilities: { stablePageIds: true },
          items: [
            {
              _id: "seo-home",
              pageId: "home",
              path: "/",
              title: "Saved home title",
              description:
                "Saved home description with enough characters for this test.",
              noindex: true,
            },
          ],
        },
      });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [], counts: {} } });
  });

  await page.goto("/vistar-console");
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "SEO workspace", exact: true })
    .click();
  await page.getByRole("button", { name: /Choose for SEO edit/ }).first().click();
  await expect(page.getByLabel("Selected page ID")).toHaveValue("home");
  await expect(
    page.getByLabel("Existing page URL path (from page directory)"),
  ).toHaveValue("/");
  await expect(
    page.getByLabel("Mark noindex (hide from search engines)"),
  ).toBeChecked();
});

test("an empty successful admin GET is retried once", async ({ page }) => {
  let analyticsAttempts = 0;
  await page.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill({ json: { ok: true, role: "owner" } });
      return;
    }
    if (path === "/analytics") {
      analyticsAttempts += 1;
      if (analyticsAttempts === 1) {
        await route.fulfill({
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "x-request-id": "empty-first-attempt",
            "access-control-expose-headers": "X-Request-ID",
          },
          body: "",
        });
        return;
      }
      await route.fulfill({
        headers: { "x-request-id": "valid-second-attempt" },
        json: {
          ok: true,
          days: 30,
          currentTotal: 18,
          previousTotal: 0,
          change: null,
          uniqueCustomers: 14,
          repeatCustomers: 3,
          daily: [],
          services: [],
          statuses: [],
          topPages: [],
        },
      });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [], counts: {} } });
  });

  await page.goto("/vistar-console");
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "Performance", exact: true })
    .click();
  await expect.poll(() => analyticsAttempts).toBe(2);
  await expect(page.getByText("18", { exact: true })).toBeVisible();
  await expect(page.locator('p[role="alert"]')).toHaveCount(0);
});

test("a repeated empty admin GET shows the response request ID", async ({
  page,
}) => {
  let analyticsAttempts = 0;
  await page.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/admin/, "");
    if (path === "/session") {
      await route.fulfill({ json: { ok: true, role: "owner" } });
      return;
    }
    if (path === "/analytics") {
      analyticsAttempts += 1;
      await route.fulfill({
        status: 200,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "x-request-id": `empty-attempt-${analyticsAttempts}`,
          "access-control-expose-headers": "X-Request-ID",
        },
        body: "",
      });
      return;
    }
    await route.fulfill({ json: { ok: true, items: [], counts: {} } });
  });

  await page.goto("/vistar-console");
  await page
    .getByRole("navigation", { name: "Admin sections" })
    .getByRole("button", { name: "Performance", exact: true })
    .click();
  await expect.poll(() => analyticsAttempts).toBe(2);
  await expect(page.locator('p[role="alert"]')).toContainText(
    "Request ID: empty-attempt-2",
  );
});
